import { Container } from "@/components/ui/Container";
import { euro, offerta, pacchetto, scadenzaTesto, type Prezzi } from "@content/pacchetto-2027";

/**
 * 4.5 Prezzo: una cifra gigante a sinistra (il totale), i tre mesi in fila a destra.
 * Dopo la scadenza i prezzi barrati e l'etichetta spariscono da soli; la prenotazione resta.
 */
export function Prezzo({ p, prenota, as: Titolo = "h2" }: { p: Prezzi; prenota: string; as?: "h1" | "h2" }) {
  const s = scadenzaTesto();
  const posti = offerta.postiDisponibili;
  const mesi = [
    { nome: "Mese 1", cifra: p.primoMese, cosa: "sito + gestione" },
    ...Array.from({ length: pacchetto.mesi - 1 }, (_, i) => ({ nome: `Mese ${i + 2}`, cifra: p.gestione, cosa: "gestione" })),
  ];
  return (
    <section id="prezzo" aria-labelledby="p27-prezzo" className="p27-prezzo su-scuro overflow-hidden py-16 lg:py-24">
      <Container>
        <Titolo id="p27-prezzo" className="p27-h2" data-entra>
          {euro(p.primoMese)} il primo mese. <br className="hidden sm:block" />
          Poi {euro(p.gestione)}.
        </Titolo>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-5">
            <p className="p27-totale" data-entra="scala">
              {euro(p.totale)}
            </p>
            <p className="mt-4 text-[20px] font-semibold leading-snug lg:text-[24px]">
              in tutto
              {p.attiva && (
                <>
                  , invece di <s className="p27-barrato">{euro(p.totaleNormale)}</s>
                </>
              )}
            </p>
            {p.attiva && (
              <p className="mt-7">
                <span className="p27-etichetta" data-entra="ruota">
                  Fino al {s.breve}
                  {posti ? ` · ${posti} ${posti === 1 ? "posto" : "posti"}` : ""}
                </span>
              </p>
            )}
          </div>

          <ol role="list" className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            {mesi.map((m, i) => (
              <li key={m.nome} className="p27-mese" data-primo={i === 0 ? "" : undefined}>
                <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.1em]">{m.nome}</span>
                <span>
                  <b>{euro(m.cifra)}</b>
                  <span className="mt-2 block text-[16px] font-semibold">{m.cosa}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-10 max-w-[64ch] text-[18px] font-medium leading-normal lg:mt-14 lg:text-[20px]">
          Il budget pubblicitario di Google o Meta non è compreso e lo decidi tu.
          {p.attiva ? ` Il prezzo del sito vale con i ${pacchetto.mesi} mesi di gestione.` : ""}
        </p>
        <p className="mt-7">
          <a href={prenota} className="p27-tasto w-full sm:w-auto" data-stile="pieno" data-track="click_cta" data-track-posizione="prezzo">
            Prenota la videocall gratuita
          </a>
        </p>
      </Container>
    </section>
  );
}
