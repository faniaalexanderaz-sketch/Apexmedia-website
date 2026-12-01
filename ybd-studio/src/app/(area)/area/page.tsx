import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { sessione } from "@/lib/sessione";
import { q, STATI_RICHIESTA, type Richiesta } from "@/lib/db";
import { disponibili } from "@/lib/regole";
import { OBIETTIVI } from "@/lib/moduli";
import { pausaAbbonamento } from "@/lib/azioni";
import { PIANI, STILI, euro } from "@/lib/offerta";
import ChiediModifica from "@/components/area/ChiediModifica";
import { Copertina } from "@/components/VideoDemo";

export const metadata: Metadata = { title: "La tua area", robots: { index: false } };

const COLORI_STATO: Record<string, string> = {
  coda: "bg-panna/10 text-panna",
  lavorazione: "bg-lilla text-ink",
  revisione: "bg-corallo text-ink",
  consegnato: "bg-lime text-ink",
};

const AVVISI: Record<string, string> = {
  portale: "La gestione dell'abbonamento non è ancora attiva. Scrivici e ci pensiamo noi.",
  pausa: "Abbonamento in pausa. Non paghi finché non lo riprendi.",
  ripreso: "Abbonamento ripreso: puoi mandare nuove richieste.",
};

const STATI_CLIENTE: Record<string, string> = {
  nessuno: "Nessun piano attivo",
  prova: "Prova",
  attivo: "Attivo",
  pausa: "In pausa",
  insoluto: "Pagamento da sistemare",
  disdetto: "Disdetto",
};

export default async function Area({ searchParams }: PageProps<"/area">) {
  const chi = await sessione();
  if (!chi) redirect("/accedi");
  if (chi.admin && !chi.cliente) redirect("/admin");
  const c = chi.cliente;
  if (!c) redirect("/accedi");
  const sp = await searchParams;

  const richieste = await q<Richiesta>("select * from ybd_richieste where cliente_id = $1 order by creato_il desc", [c.id]);
  const disp = await disponibili(c);
  const piano = PIANI.find((p) => p.id === c.piano);
  const avviso = typeof sp.avviso === "string" ? AVVISI[sp.avviso] : undefined;

  return (
    <div className="wrap pt-10">
      {sp.inviata === "1" ? (
        <p role="status" className="mb-6 rounded-2xl bg-lime p-4 font-semibold text-ink">
          Richiesta ricevuta. La prendiamo in carico: il video arriva entro {piano?.consegna ?? "48 ore lavorative"}.
        </p>
      ) : null}
      {avviso ? (
        <p role="status" className="mb-6 rounded-2xl bg-ink-2 p-4 ring-1 ring-panna/15">
          {avviso}
        </p>
      ) : null}

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="occhiello text-lime">La tua area</p>
          <h1 className="titolo mt-3 text-[clamp(40px,6vw,72px)]">
            {c.nome ? `Ciao ${c.nome.split(" ")[0]}` : "Ciao"}, ecco i tuoi video
          </h1>
        </div>
        {disp.puo ? (
          <Link href="/area/nuova" className="btn btn-lime self-start md:self-auto">
            Nuova richiesta <span className="freccia" aria-hidden>→</span>
          </Link>
        ) : null}
      </div>

      <section aria-labelledby="t-piano" className="mt-10 grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[28px] bg-ink-2 p-6 ring-1 ring-panna/10 md:p-8">
          <h2 id="t-piano" className="occhiello text-fumo">
            Il tuo piano
          </h2>
          <p className="titolo mt-3 text-[40px]">
            {c.stato === "prova" ? "Prova" : piano ? piano.nome : "—"}
            <span className="ml-3 align-middle text-[15px] font-semibold tracking-normal">
              <span className="rounded-full bg-panna/10 px-3 py-1">{STATI_CLIENTE[c.stato]}</span>
              {c.fondatore ? <span className="ml-2 rounded-full bg-corallo px-3 py-1 text-ink">Fondatore</span> : null}
            </span>
          </p>
          <p className="mt-3 text-fumo">
            {disp.puo
              ? disp.restano === "illimitati"
                ? "Richieste illimitate: le lavoriamo in ordine."
                : `Puoi mandare ancora ${disp.restano} ${disp.restano === 1 ? "richiesta" : "richieste"} questo mese.`
              : disp.motivo}
          </p>
          {c.stato === "prova" && c.codice_sconto && c.codice_scade && new Date(c.codice_scade) > new Date() ? (
            <p className="mt-4 rounded-2xl bg-lime/10 p-4 text-[15px] ring-1 ring-lime/30">
              Abbonati entro il {new Date(c.codice_scade).toLocaleDateString("it-IT")}: i {euro(49)} della prova ti vengono
              scalati da soli.{" "}
              <Link href="/prezzi" className="link font-semibold text-lime">
                Scegli il piano
              </Link>
            </p>
          ) : null}
          {c.stato === "nessuno" || c.stato === "disdetto" ? (
            <Link href="/prezzi" className="btn btn-lime mt-6">
              Scegli un piano <span className="freccia" aria-hidden>→</span>
            </Link>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 rounded-[28px] bg-ink-2 p-6 ring-1 ring-panna/10 md:p-8">
          <h2 className="occhiello text-fumo">Abbonamento</h2>
          <p className="text-fumo">Cambia piano o carta, scarica le fatture, disdici.</p>
          <form action="/api/portale" method="post">
            <button className="btn btn-linea w-full">Gestisci abbonamento e fatture</button>
          </form>
          {c.stripe_abbonamento && (c.stato === "attivo" || c.stato === "pausa") ? (
            <form action={pausaAbbonamento}>
              <input type="hidden" name="azione" value={c.stato === "pausa" ? "riprendi" : "pausa"} />
              <button className="btn w-full !text-[15px] text-fumo hover:text-panna">
                {c.stato === "pausa" ? "Riprendi l'abbonamento" : "Metti in pausa"}
              </button>
            </form>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="t-richieste" className="mt-14">
        <h2 id="t-richieste" className="titolo text-[36px]">
          Le tue richieste
        </h2>
        {richieste.length === 0 ? (
          <div className="mt-6 rounded-[28px] border border-dashed border-panna/20 p-8">
            <p className="text-[18px]">Ancora nessuna richiesta. Il modulo richiede 2 minuti.</p>
            {disp.puo ? (
              <Link href="/area/nuova" className="btn btn-lime mt-5">
                Manda la prima richiesta <span className="freccia" aria-hidden>→</span>
              </Link>
            ) : null}
          </div>
        ) : (
          <ul className="mt-6 flex flex-col gap-4">
            {richieste.map((r) => {
              const stile = STILI.find((s) => s.slug === r.stile);
              return (
                <li key={r.id} className="grid gap-5 rounded-[28px] bg-ink-2 p-5 ring-1 ring-panna/10 md:grid-cols-[120px_1fr] md:p-6">
                  <div className="hidden md:block">
                    <span className="relative block aspect-[9/16] w-full overflow-hidden rounded-2xl [container-type:inline-size]">
                      <Copertina slug={r.stile} />
                    </span>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-[14px] font-semibold ${COLORI_STATO[r.stato]}`}>
                        {STATI_RICHIESTA[r.stato]}
                      </span>
                      <span className="text-[14px] text-fumo">
                        #{r.id} · {new Date(r.creato_il).toLocaleDateString("it-IT")} · {stile?.nome} · {r.formato}
                      </span>
                    </div>
                    <p className="font-semibold">{OBIETTIVI[r.obiettivo as keyof typeof OBIETTIVI]}</p>
                    <p className="line-clamp-3 text-fumo">{r.testo}</p>
                    {r.modifiche.length ? (
                      <p className="text-[14px] text-fumo">Modifiche chieste: {r.modifiche.length}</p>
                    ) : null}
                    {r.video_url && (r.stato === "revisione" || r.stato === "consegnato") ? (
                      <div className="mt-2 flex flex-wrap items-start gap-3">
                        <a href={r.video_url} download className="btn btn-lime !min-h-11 !px-5 !text-[15px]" rel="noopener">
                          Scarica il video
                        </a>
                        <ChiediModifica id={r.id} />
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
