import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { sessione } from "@/lib/sessione";
import { MODALITA_DEMO, q, STATI_RICHIESTA, type Richiesta } from "@/lib/db";
import { OBIETTIVI } from "@/lib/moduli";
import { STRIPE_ATTIVO } from "@/lib/stripe";
import { EMAIL_ATTIVE } from "@/lib/email";
import { TUTTI_I_PIANI as PIANI, STILI, postiFondatori } from "@/lib/offerta";
import SchedaAdmin from "@/components/area/SchedaAdmin";
import PreparaStripe from "@/components/area/PreparaStripe";

export const metadata: Metadata = { title: "Pannello", robots: { index: false } };

type Riga = Richiesta & { email: string; nome: string | null; piano: string | null; stato_cliente: string };

const FILTRI = [
  ["aperte", "Da fare"],
  ["revisione", "Da rivedere"],
  ["consegnato", "Consegnate"],
  ["tutte", "Tutte"],
] as const;

export default async function Admin({ searchParams }: PageProps<"/admin">) {
  const chi = await sessione();
  if (!chi?.admin) redirect("/accedi");
  const sp = await searchParams;
  const filtro = typeof sp.f === "string" && FILTRI.some(([k]) => k === sp.f) ? sp.f : "aperte";

  const dove =
    filtro === "aperte" ? "where r.stato in ('coda','lavorazione')" : filtro === "tutte" ? "" : "where r.stato = $1";
  const righe = await q<Riga>(
    `select r.*, c.email, c.nome, c.piano, c.stato as stato_cliente from ybd_richieste r
     join ybd_clienti c on c.id = r.cliente_id ${dove}
     order by (r.stato = 'coda') desc, r.creato_il asc limit 200`,
    dove.includes("$1") ? [filtro] : [],
  );
  const conti = await q<{ stato: string; n: number }>("select stato, count(*)::int as n from ybd_richieste group by stato");
  const clienti = await q<{ stato: string; n: number }>("select stato, count(*)::int as n from ybd_clienti group by stato");
  const n = (lista: { stato: string; n: number }[], s: string) => lista.find((x) => x.stato === s)?.n ?? 0;

  return (
    <div className="wrap pt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="occhiello text-lime">Pannello di Alex</p>
          <h1 className="titolo mt-3 text-[clamp(40px,6vw,72px)]">Richieste dei clienti</h1>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["In coda", n(conti, "coda")],
          ["In lavorazione", n(conti, "lavorazione")],
          ["Da rivedere", n(conti, "revisione")],
          ["Clienti attivi", n(clienti, "attivo")],
          ["Posti fondatori liberi", postiFondatori()],
        ].map(([t, v]) => (
          <div key={t} className="rounded-2xl bg-ink-2 p-4 ring-1 ring-panna/10">
            <dt className="text-[14px] text-fumo">{t}</dt>
            <dd className="titolo mt-1 text-[36px] tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <details className="mt-4 rounded-2xl bg-ink-2 p-4 ring-1 ring-panna/10">
        <summary className="cursor-pointer font-semibold">Stato dei collegamenti</summary>
        <ul className="mt-3 grid gap-2 text-[15px] md:grid-cols-2">
          <li>Database: {MODALITA_DEMO ? "non collegato (demo)" : "collegato"}</li>
          <li>Pagamenti Stripe: {STRIPE_ATTIVO ? "attivi" : "mancano le chiavi"}</li>
          <li>Email (Resend): {EMAIL_ATTIVE ? "attive" : "mancano le chiavi"}</li>
          <li>Caricamento file: {process.env.BLOB_READ_WRITE_TOKEN ? "attivo" : "manca il Blob store"}</li>
        </ul>
        {STRIPE_ATTIVO ? (
          <div className="mt-4">
            <PreparaStripe />
          </div>
        ) : null}
      </details>

      <nav aria-label="Filtra" className="mt-8 flex flex-wrap gap-2">
        {FILTRI.map(([k, t]) => (
          <Link
            key={k}
            href={`/admin?f=${k}`}
            aria-current={filtro === k ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold ring-1 ring-panna/15 ${
              filtro === k ? "bg-panna text-ink" : "hover:bg-ink-2"
            }`}
          >
            {t}
          </Link>
        ))}
      </nav>

      {righe.length === 0 ? (
        <p className="mt-8 rounded-[28px] border border-dashed border-panna/20 p-8 text-[18px]">Niente qui. Ottimo.</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {righe.map((r) => (
            <li key={r.id} className="grid gap-6 rounded-[28px] bg-ink-2 p-5 ring-1 ring-panna/10 lg:grid-cols-[1.4fr_1fr] lg:p-7">
              <div className="flex flex-col gap-3">
                <p className="flex flex-wrap items-center gap-3 text-[14px] text-fumo">
                  <span className="rounded-full bg-panna/10 px-3 py-1 font-semibold text-panna">{STATI_RICHIESTA[r.stato]}</span>
                  #{r.id} · {new Date(r.creato_il).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" })}
                  {r.da_prova ? <span className="rounded-full bg-corallo px-3 py-1 font-semibold text-ink">Prova</span> : null}
                  {r.scadenza ? <span>entro il {new Date(r.scadenza).toLocaleDateString("it-IT")}</span> : null}
                </p>
                <p className="text-[18px] font-semibold">
                  {r.nome ? `${r.nome} · ` : ""}
                  <a className="link" href={`mailto:${r.email}`}>
                    {r.email}
                  </a>
                  <span className="ml-2 text-[15px] font-normal text-fumo">
                    {PIANI.find((p) => p.id === r.piano)?.nome ?? r.stato_cliente}
                  </span>
                </p>
                <dl className="grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-[auto_1fr]">
                  <dt className="text-fumo">Obiettivo</dt>
                  <dd>{OBIETTIVI[r.obiettivo as keyof typeof OBIETTIVI]}</dd>
                  <dt className="text-fumo">Stile</dt>
                  <dd>{STILI.find((s) => s.slug === r.stile)?.nome}</dd>
                  <dt className="text-fumo">Formato</dt>
                  <dd>
                    {r.formato} · {r.durata >= 600 ? "YouTube, oltre 10 min" : `${r.durata} s`}
                  </dd>
                  <dt className="text-fumo">Testo</dt>
                  <dd className="whitespace-pre-line">{r.testo}</dd>
                  {r.link ? (
                    <>
                      <dt className="text-fumo">Link</dt>
                      <dd>
                        <a className="link break-all text-lime" href={r.link} target="_blank" rel="noopener noreferrer">
                          {r.link}
                        </a>
                      </dd>
                    </>
                  ) : null}
                  {r.logo_url ? (
                    <>
                      <dt className="text-fumo">Logo</dt>
                      <dd>
                        <a className="link text-lime" href={r.logo_url} target="_blank" rel="noopener noreferrer">
                          Apri il logo
                        </a>
                      </dd>
                    </>
                  ) : null}
                  {r.note ? (
                    <>
                      <dt className="text-fumo">Note</dt>
                      <dd className="whitespace-pre-line">{r.note}</dd>
                    </>
                  ) : null}
                </dl>
                {r.modifiche.length ? (
                  <div className="rounded-2xl bg-corallo/15 p-4 ring-1 ring-corallo/40">
                    <p className="font-semibold">Modifiche chieste</p>
                    <ol className="mt-2 list-decimal pl-5 text-[15px]">
                      {r.modifiche.map((m, i) => (
                        <li key={i}>
                          {m.testo}{" "}
                          <span className="text-fumo">({new Date(m.quando).toLocaleDateString("it-IT")})</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </div>
              <SchedaAdmin id={r.id} stato={r.stato} video={r.video_url} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
