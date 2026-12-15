import Link from "next/link";
import { Pianta } from "../segno/Pianta";

/** Intestazione delle pagine prodotto: percorso, titolo grande, una riga, e a destra quello che serve (carta, cifra…). */
export function TestataProdotto({
  percorso,
  occhiello,
  titolo,
  sotto,
  children,
  scura = false,
  tinta = "carta",
}: {
  percorso: { href: string; nome: string }[];
  occhiello: string;
  titolo: React.ReactNode;
  sotto: string;
  children?: React.ReactNode;
  scura?: boolean;
  tinta?: "carta" | "sole" | "pesca" | "cielo" | "rosso";
}) {
  const rosso = tinta === "rosso";
  const chiaro = scura || rosso;
  const fondo = scura ? "su-notte bg-notte text-avorio" : rosso ? "su-rosso bg-rosso" : { carta: "bg-carta", sole: "bg-sole", pesca: "bg-pesca", cielo: "bg-cielo" }[tinta];
  return (
    <section className={`relative overflow-hidden border-b border-pietra ${fondo}`} aria-labelledby="titolo-prodotto">
      <Pianta className={`pointer-events-none absolute -right-24 -bottom-40 h-[34rem] w-[34rem] ${chiaro ? "text-ottone-chiaro/30" : "text-ottone/35"}`} spessore={1} />
      <div className="contenitore griglia relative gap-y-10 py-10 md:py-16">
        <div className={children ? "col-span-12 lg:col-span-7" : "col-span-12 lg:col-span-9"}>
          <nav aria-label="Percorso" className="text-[0.9375rem]">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <Link href="/" className="link font-medium">
                  Pagina iniziale
                </Link>
              </li>
              {percorso.map((p, i) => (
                <li key={p.href} className="flex items-center gap-2">
                  <span aria-hidden className={chiaro ? "opacity-60" : "text-muto"}>/</span>
                  {i === percorso.length - 1 ? (
                    <span aria-current="page" className={chiaro ? "opacity-90" : "text-muto"}>
                      {p.nome}
                    </span>
                  ) : (
                    <Link href={p.href} className="link font-medium">
                      {p.nome}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <p className="occhiello mt-8">{occhiello}</p>
          <h1 id="titolo-prodotto" className={`display mt-3 ${scura ? "text-avorio" : rosso ? "text-white" : "text-notte"}`}>
            {titolo}
          </h1>
          <p className={`introduzione mt-6 ${scura ? "text-avorio/85" : rosso ? "text-white/90" : "text-grafite"}`}>{sotto}</p>
        </div>
        {children && <div className="col-span-12 self-center lg:col-span-5">{children}</div>}
      </div>
    </section>
  );
}
