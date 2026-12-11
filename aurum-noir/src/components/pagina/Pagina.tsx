// Guscio delle pagine di contenuto: intestazione, testo leggibile e una sola azione finale.
import { Breadcrumb } from "../Breadcrumb";
import { Link } from "../motion/TransitionLink";

export interface Blocco {
  titolo?: string;
  sotto?: string;
  testo?: string[];
  elenco?: string[];
}

export function Testata({ voci, etichetta, titolo, testo, atmo, children }: { voci: { nome: string; href: string }[]; etichetta: string; titolo: React.ReactNode; testo?: string; atmo?: string; children?: React.ReactNode }) {
  return (
    <section data-atmo={atmo} className="relative overflow-hidden pb-14 sotto-testata">
      <div className="wrap relative">
        <Breadcrumb voci={[{ nome: "Home", href: "/" }, ...voci]} />
        <div className="mt-10 grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="etichetta text-aurum">{etichetta}</p>
            <h1 data-split className="titolo mt-4 text-[clamp(2.8rem,7vw,6.2rem)]">
              {titolo}
            </h1>
          </div>
          {testo || children ? (
            <div className="max-w-lg lg:col-span-5 lg:justify-self-end">
              {testo ? <p className="text-[17px] text-avorio/85">{testo}</p> : null}
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function Prosa({ blocchi }: { blocchi: Blocco[] }) {
  return (
    <div className="prosa">
      {blocchi.map((b, i) => (
        <section key={i}>
          {b.titolo ? <h2>{b.titolo}</h2> : null}
          {b.sotto ? <h3>{b.sotto}</h3> : null}
          {b.testo?.map((t, j) => <p key={j}>{t}</p>)}
          {b.elenco ? (
            <ul>
              {b.elenco.map((t, j) => (
                <li key={j}>{t}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </div>
  );
}

/** Chiusura di pagina: una sola azione primaria e un'alternativa discreta. */
export function Chiusura({ titolo, cta, href, secondaria }: { titolo: React.ReactNode; cta: string; href: string; secondaria?: { testo: string; href: string } }) {
  return (
    <section className="wrap py-20 md:py-28">
      <div className="relative overflow-hidden rounded-3xl border border-filetto bg-velluto px-6 py-14 text-center md:px-16 md:py-20">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-aurum/10 blur-3xl" />
        <h2 className="titolo relative text-[clamp(2.2rem,4.4vw,3.8rem)]">{titolo}</h2>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-6">
          <Link href={href} className="cta cta-oro" data-magnetico="0.2">
            {cta}
          </Link>
          {secondaria ? (
            <Link href={secondaria.href} className="link-oro text-[12px] font-semibold tracking-[0.2em] uppercase">
              {secondaria.testo}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
