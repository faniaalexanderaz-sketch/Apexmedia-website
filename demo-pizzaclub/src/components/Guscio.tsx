"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowCounterClockwise, CalendarBlank, CaretDown, ChatCircleText, CurrencyEur, House, List, MonitorPlay, SignOut, Storefront, UsersThree, X } from "@phosphor-icons/react";
import { APERTI, IN_APERTURA, nomeLocale } from "@/data/locali";
import { chiedi, ErroreApi } from "@/lib/client";
import { useDemo } from "./Contesto";
import { MargheritaTratto } from "./Margherita";

const VOCI = [
  { via: "/oggi", nome: "Oggi", Icona: House },
  { via: "/clienti", nome: "Clienti", Icona: UsersThree },
  { via: "/prenotazioni", nome: "Prenotazioni", Icona: CalendarBlank },
  { via: "/messaggi", nome: "Messaggi", Icona: ChatCircleText },
  { via: "/incassi", nome: "Incassi", Icona: CurrencyEur },
];

export function SceltaLocale() {
  const { ruolo, locale, scegli } = useDemo();
  if (ruolo === "locale") return <p className="scelta ferma"><Storefront aria-hidden weight="bold" /><span>{nomeLocale(locale)}</span></p>;
  return (
    <label className="scelta">
      <span className="nascosto">Locale</span>
      <Storefront aria-hidden weight="bold" />
      <select value={locale} onChange={(e) => scegli(e.target.value)}>
        <option value="rete">Tutta la rete</option>
        <optgroup label="Locali aperti">{APERTI.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</optgroup>
        <optgroup label="In arrivo">{IN_APERTURA.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</optgroup>
      </select>
      <CaretDown aria-hidden weight="bold" />
    </label>
  );
}

function Vista() {
  const { ruolo, massimo, mio, avvisa } = useDemo();
  if (massimo !== "sede") return null;
  const passa = async (r: "sede" | "locale") => {
    if (r === ruolo) return;
    try {
      await chiedi("/api/vista", { metodo: "POST", corpo: { ruolo: r } });
      location.assign("/oggi");
    } catch (e) {
      avvisa((e as ErroreApi).message, "errore");
    }
  };
  return (
    <div className="vista" role="group" aria-label="Chi guarda">
      <button aria-pressed={ruolo === "sede"} onClick={() => passa("sede")}>Sede</button>
      <button aria-pressed={ruolo === "locale"} onClick={() => passa("locale")} title={`Come lo vede ${nomeLocale(mio)}`}>Locale</button>
    </div>
  );
}

function Ricomincia() {
  const d = useRef<HTMLDialogElement>(null);
  const [fa, setFa] = useState(false);
  const { ruolo, avvisa, tocca } = useDemo();
  if (ruolo !== "sede") return null;
  const vai = async () => {
    setFa(true);
    try {
      await chiedi("/api/ricomincia", { metodo: "POST", corpo: { conferma: true } });
      d.current?.close();
      tocca();
      avvisa("La demo è tornata com'era all'inizio.");
    } catch (e) {
      avvisa((e as ErroreApi).message, "errore");
    }
    setFa(false);
  };
  return (
    <>
      <button className="voce" onClick={() => d.current?.showModal()}><ArrowCounterClockwise aria-hidden weight="bold" />Ricomincia la demo</button>
      <dialog ref={d} className="finestra" aria-labelledby="t-ricomincia">
        <h2 id="t-ricomincia">Ricominciare la demo?</h2>
        <p>Si cancellano le iscrizioni, le visite e gli incassi inseriti durante le prove. I dati inventati tornano come all&apos;inizio.</p>
        <div className="tasti">
          <button className="tasto" onClick={vai} disabled={fa}>{fa ? "Ricomincio" : "Sì, ricomincia"}</button>
          <button className="tasto linea" onClick={() => d.current?.close()}>Lascia tutto così</button>
        </div>
      </dialog>
    </>
  );
}
function Esci() {
  return <button className="voce" onClick={() => chiedi("/api/esci", { metodo: "POST" }).finally(() => location.assign("/entra"))}><SignOut aria-hidden weight="bold" />Esci</button>;
}

export function Guscio({ provvisorio, children }: { provvisorio: boolean; children: React.ReactNode }) {
  const via = usePathname();
  const { ruolo } = useDemo();
  const altro = useRef<HTMLDialogElement>(null);
  const voci = (dove: string) => (
    <nav className={dove} aria-label="Sezioni">
      {VOCI.map(({ via: v, nome, Icona }) => {
        const qui = via.startsWith(v);
        return <Link key={v} href={v} aria-current={qui ? "page" : undefined}><Icona aria-hidden weight={qui ? "fill" : "bold"} /><span>{nome}</span></Link>;
      })}
    </nav>
  );
  return (
    <div className="guscio">
      <a className="salta" href="#contenuto">Vai al contenuto</a>
      <aside className="lato">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo" src="/materiali/logo-bianco.webp" alt="PizzaClub No Limits" />
        {voci("menu")}
        <div className="lato-fondo">
          <Ricomincia />
          <Esci />
          <p>Dimostrazione preparata da Apex Media</p>
        </div>
      </aside>
      <div className="corpo">
        <div className="barra">
          <p className="demo">Demo: clienti, prenotazioni e incassi sono inventati</p>
          <div className="barra-riga">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo" src="/materiali/logo-bianco.webp" alt="PizzaClub No Limits" />
            <SceltaLocale />
            <div className="solo-largo"><Vista /></div>
            {ruolo === "sede" && <Link className="presenta solo-largo" href="/presenta"><MonitorPlay aria-hidden weight="bold" />Presenta</Link>}
            <button className="apri-altro" aria-label="Altre scelte" onClick={() => altro.current?.showModal()}><List aria-hidden weight="bold" /></button>
          </div>
        </div>
        {provvisorio && <p className="provvisorio">Archivio provvisorio: il database non è ancora collegato e i dati inseriti possono sparire.</p>}
        <main id="contenuto" tabIndex={-1}>{children}</main>
      </div>
      {voci("sotto")}
      <dialog ref={altro} className="cassetto" aria-label="Altre scelte" onClick={(e) => e.target === e.currentTarget && altro.current?.close()}>
        <div>
          <button className="chiudi" aria-label="Chiudi" onClick={() => altro.current?.close()}><X aria-hidden weight="bold" /></button>
          <Vista />
          {ruolo === "sede" && <Link className="voce" href="/presenta"><MonitorPlay aria-hidden weight="bold" />Presenta in videochiamata</Link>}
          <Ricomincia />
          <Esci />
          <p>Dimostrazione preparata da Apex Media</p>
        </div>
      </dialog>
    </div>
  );
}

/** Testata nera col taglio in diagonale: l'unico taglio della pagina */
export function Testata({ titolo, sotto, azioni, children, bassa }: { titolo: string; sotto?: React.ReactNode; azioni?: React.ReactNode; children?: React.ReactNode; bassa?: boolean }) {
  return (
    <header className={`testata${bassa ? " bassa" : ""}`}>
      <MargheritaTratto className="testata-fiore" />
      <div className="testata-titolo">
        <h1>{titolo}</h1>
        {sotto && <p>{sotto}</p>}
      </div>
      {azioni && <div className="testata-azioni">{azioni}</div>}
      {children}
    </header>
  );
}
