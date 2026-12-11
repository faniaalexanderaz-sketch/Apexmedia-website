// Sezioni della home (server). Ogni blocco serve uno dei tre obiettivi: vendere, raccogliere lead B2B, dare fiducia.
import type { ProdottoCard } from "@/lib/catalog/card";
import { varianteIngresso } from "@/lib/catalog/card";
import type { Categoria, Prodotto } from "@/lib/catalog/types";
import { OCCASIONI } from "@/lib/catalog/data";
import { alKg, euro } from "@/lib/format";
import { urlProdotto } from "@/lib/url";
import { ProductCard } from "../product/ProductCard";
import { ProductRender } from "../product/ProductRender";
import { AddToCart } from "../cart/AddToCart";
import { Link } from "../motion/TransitionLink";
import { IconaFreccia, IconaRegalo } from "../ui/Icone";
import { LeadForm } from "../forms/LeadForm";
import { ApriConcierge } from "../layout/ApriConcierge";
import { Perle } from "./Perle";
import { Taglio } from "./Taglio";
import { Contatore } from "./Contatore";
import { RitoConsegna } from "./RitoConsegna";

export function Intestazione({ numero, etichetta, titolo, testo, id }: { numero?: string; etichetta: string; titolo: React.ReactNode; testo?: string; id?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="etichetta flex items-center gap-4 text-aurum">
        {numero ? <span className="text-cenere">{numero}</span> : null}
        <span data-rivela="filetto" className="h-px w-10 bg-aurum/60" aria-hidden="true" />
        {etichetta}
      </p>
      <h2 id={id} data-split className="titolo mt-5 text-[clamp(2.6rem,5.4vw,5rem)]">
        {titolo}
      </h2>
      {testo ? (
        <p data-rivela className="mt-5 max-w-xl text-[17px] text-avorio/80">
          {testo}
        </p>
      ) : null}
    </div>
  );
}

// ---------------- c. Le Icone ----------------
export function Icone({ prodotti }: { prodotti: ProdottoCard[] }) {
  return (
    <section className="py-24 md:py-36" aria-labelledby="icone-titolo">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Intestazione id="icone-titolo" numero="01" etichetta="Le Icone" titolo={<>Sei ragioni per <em>tornare</em>.</>} testo="I prodotti che i nostri clienti riordinano. Prezzo chiaro, formato d'ingresso, aggiungi al carrello senza lasciare la pagina." />
          <Link href="/boutique" className="link-oro text-[12px] font-semibold tracking-[0.2em] uppercase">
            Tutta la boutique
          </Link>
        </div>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {prodotti.map((p, i) => (
            <li key={p.slug} data-rivela data-ritardo={(i % 3) * 0.08}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------- d. Categorie ----------------
function MiniProdotto({ p }: { p: ProdottoCard }) {
  const v = varianteIngresso(p);
  return (
    <li className="flex items-center gap-4 border-t border-avorio/10 py-3.5">
      <div className="h-14 w-14 shrink-0">
        <ProductRender visual={p.visual} className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <Link href={urlProdotto(p)} className="font-display text-xl leading-tight hover:text-perla">
          {p.nome}
        </Link>
        <p className="truncate text-[13px] text-fumo">
          {v.label} · <span className="text-avorio">{euro(v.prezzo)}</span>
          {alKg(v.prezzo, v.grammi) ? ` · ${alKg(v.prezzo, v.grammi)}` : ""}
        </p>
      </div>
      {p.stato.ordinabile ? <AddToCart prodotto={p} variante={v} stile="tondo" /> : null}
    </li>
  );
}

const CTA_CATEGORIA: Record<string, string> = {
  caviale: "Scopri il caviale",
  iberico: "Scopri l'ibérico",
  "eccellenze-italiane": "Scopri le eccellenze",
  tartufo: "Scopri il tartufo",
  "dal-mare": "Scopri le rarità",
  cofanetti: "Scopri i cofanetti",
};

export function PannelloCategoria({ c, indice, prodotti, protagonista }: { c: Categoria; indice: number; prodotti: ProdottoCard[]; protagonista: Prodotto }) {
  const pari = indice % 2 === 0;
  let visual: React.ReactNode = (
    <div data-rivela="perla" className="relative aspect-square w-full max-w-[560px]">
      <ProductRender visual={protagonista.visual} etichetta={protagonista.visual.kind === "tin" ? protagonista.nome : undefined} className="h-full w-full" titolo={protagonista.nome} />
    </div>
  );
  if (c.effetto === "contatore") {
    visual = (
      <div className="grid w-full max-w-[560px] gap-10">
        <Contatore valore={72} unita="mesi" etichetta="Parmigiano Reggiano, la riserva più lunga" />
        <Contatore valore={25} unita="anni" etichetta="Aceto Balsamico Tradizionale Extravecchio" />
        <Contatore valore={24} unita="mesi" etichetta="Culatello di Zibello DOP" />
      </div>
    );
  }
  return (
    <section data-atmo={c.atmosfera} className="relative isolate overflow-hidden py-24 md:py-32" aria-labelledby={`cat-${c.id}`}>
      {c.effetto === "perle" ? <Perle /> : null}
      {c.effetto === "onda" ? <Onde /> : null}
      <div className={`wrap relative grid items-center gap-14 lg:grid-cols-2 ${pari ? "" : "lg:[&>*:first-child]:order-2"}`}>
        <div className="relative z-10">
          <p className="etichetta text-aurum">
            <span className="text-cenere">{String(indice + 1).padStart(2, "0")}</span>
            <span className="mx-3 inline-block h-px w-8 bg-aurum/60 align-middle" aria-hidden="true" />
            {c.claim}
          </p>
          <h3 id={`cat-${c.id}`} data-split className="titolo mt-5 text-[clamp(3rem,6.5vw,6.5rem)]">
            {c.nome}
          </h3>
          <p data-rivela className="mt-5 max-w-lg text-[17px] text-avorio/80">
            {c.descrizione}
          </p>
          <ul data-rivela className="mt-8 max-w-lg">
            {prodotti.map((p) => (
              <MiniProdotto key={p.slug} p={p} />
            ))}
          </ul>
          <Link href={`/boutique/${c.id}`} className="cta cta-linea mt-8" data-magnetico="0.2">
            {CTA_CATEGORIA[c.id]}
            <IconaFreccia className="h-4 w-4" />
          </Link>
        </div>
        <div className="relative flex justify-center">{visual}</div>
      </div>
      {c.effetto === "coltello" ? <Taglio colore={c.atmosfera} /> : null}
    </section>
  );
}

function Onde() {
  return (
    <svg aria-hidden="true" className="absolute inset-x-0 bottom-0 h-56 w-[200%] opacity-40 motion-safe:animate-[onda_18s_linear_infinite]" viewBox="0 0 2880 220" preserveAspectRatio="none">
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M0 ${120 + i * 28} C 240 ${80 + i * 28}, 480 ${160 + i * 28}, 720 ${120 + i * 28} S 1200 ${80 + i * 28}, 1440 ${120 + i * 28} S 1920 ${160 + i * 28}, 2160 ${120 + i * 28} S 2640 ${80 + i * 28}, 2880 ${120 + i * 28}`}
          fill="none"
          stroke="#c9a24b"
          strokeOpacity={0.35 - i * 0.1}
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}

// ---------------- e. Occasioni ----------------
export function Occasioni() {
  return (
    <section className="py-24 md:py-36" aria-labelledby="occasioni-titolo">
      <div className="wrap">
        <Intestazione id="occasioni-titolo" numero="03" etichetta="Per occasione" titolo={<>Scegli il <em>momento</em>.</>} />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-filetto bg-filetto sm:grid-cols-2 lg:grid-cols-5">
          {OCCASIONI.map((o, i) => (
            <li key={o.id} data-rivela data-ritardo={i * 0.06} className="bg-noir">
              <Link href={`/boutique?occasione=${o.id}`} className="group flex h-full min-h-[220px] flex-col justify-between p-7 transition-colors duration-500 hover:bg-velluto">
                <span className="etichetta text-cenere">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-display text-[30px] leading-tight transition-colors group-hover:text-perla">{o.nome}</span>
                  <span className="mt-2 block text-[14px] text-fumo">{o.testo}</span>
                </span>
                <IconaFreccia className="h-5 w-5 text-aurum transition-transform duration-500 group-hover:translate-x-2" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------- f. Riserva ----------------
export function Riserva({ prodotti }: { prodotti: Prodotto[] }) {
  return (
    <section data-atmo="#2A2010" className="relative overflow-hidden py-24 md:py-36" aria-labelledby="riserva-titolo">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(201,162,75,0.22),transparent_70%)]" />
      <div className="wrap relative">
        <div className="grid items-end gap-10 lg:grid-cols-2">
          <Intestazione id="riserva-titolo" numero="04" etichetta="Riserva" titolo={<>Ciò che non si <em>trova</em>. Si assegna.</>} />
          <p data-rivela className="max-w-md text-[17px] text-avorio/85 lg:justify-self-end">
            Lotti rari, tartufo bianco in stagione, caviale albino. Pochi pezzi l&apos;anno: il Concierge ti conferma disponibilità, lotto e quotazione del giorno.
          </p>
        </div>
        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {prodotti.map((p, i) => (
            <li key={p.slug} data-rivela data-ritardo={i * 0.1} className="group relative rounded-2xl border border-aurum/25 bg-noir/40 p-6 backdrop-blur-sm">
              <div className="mx-auto aspect-square w-4/5">
                <ProductRender visual={p.visual} etichetta={p.visual.kind === "tin" ? p.nome : undefined} className="h-full w-full" />
              </div>
              <p className="etichetta mt-4 text-aurum">{p.sottotitolo}</p>
              <h3 className="mt-2 font-display text-3xl">
                <Link href={urlProdotto(p)} className="after:absolute after:inset-0">
                  {p.nome}
                </Link>
              </h3>
              <p className="mt-2 text-[14px] text-fumo">
                {p.quotazioneKg ? `Quotazione indicativa ${euro(p.quotazioneKg)}/kg` : p.modalita === "concierge" ? "Su allocazione, prezzo su richiesta" : `Da ${euro(p.varianti[0].prezzo)} · ${p.varianti[0].label}`}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <ApriConcierge className="cta cta-oro" interesse="Riserva">
            Richiedi al Concierge
          </ApriConcierge>
          <Link href="/riserva" className="link-oro text-[12px] font-semibold tracking-[0.2em] uppercase">
            Tutta la Riserva
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------------- g. Il Rito della Consegna ----------------
export function Rito() {
  return (
    <section className="py-24 md:py-36" aria-labelledby="rito-titolo">
      <div className="wrap">
        <Intestazione id="rito-titolo" numero="05" etichetta="Il Rito della Consegna" titolo={<>Dall&apos;origine alla tua tavola, <em>senza interruzioni</em>.</>} />
        <RitoConsegna />
      </div>
    </section>
  );
}

// ---------------- h. Regali aziendali ----------------
export function RegaliAziendali() {
  return (
    <section id="regali" className="py-24 md:py-36" aria-labelledby="regali-titolo">
      <div className="wrap grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Intestazione id="regali-titolo" numero="06" etichetta="Regali aziendali" titolo={<>Il regalo che i tuoi clienti <em>ricorderanno</em>.</>} />
          <ul data-rivela className="mt-8 space-y-4 text-[16px] text-avorio/85">
            {[
              "Cofanetti su misura da 10 pezzi, con il tuo biglietto",
              "Consegna a ogni destinatario nella data che scegli",
              "Catena del freddo garantita fino alla porta",
              "Fattura all'azienda, un solo referente",
            ].map((x) => (
              <li key={x} className="flex gap-3">
                <IconaRegalo className="mt-0.5 h-5 w-5 shrink-0 text-aurum" />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div data-rivela className="rounded-2xl border border-filetto bg-velluto p-6 md:p-10 lg:col-span-7">
          <p className="etichetta text-aurum">Risposta entro 24 ore</p>
          <p className="mt-2 mb-8 font-display text-3xl">Cinque campi. Al resto pensiamo noi.</p>
          <LeadForm tipo="aziendale" />
        </div>
      </div>
    </section>
  );
}

// ---------------- i. Le Cercle ----------------
export function Cercle() {
  return (
    <section className="py-24 md:py-32" aria-labelledby="cercle-titolo">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-3xl border border-filetto bg-velluto px-6 py-14 md:px-16 md:py-20">
          <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-aurum/10 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="etichetta text-aurum">Le Cercle</p>
              <h2 id="cercle-titolo" data-split className="titolo mt-4 text-[clamp(2.4rem,4.6vw,4.2rem)]">
                Prima degli altri. <em>Mai in saldo.</em>
              </h2>
              <p className="mt-5 max-w-md text-[16px] text-avorio/80">Accesso anticipato ai lotti rari e alle prenotazioni di stagione: tartufo bianco, Beluga in grande formato, nuove cantine di jamón.</p>
            </div>
            <LeadForm tipo="cercle" />
          </div>
        </div>
      </div>
    </section>
  );
}
