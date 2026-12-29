import { Container } from "@/components/ui/Container";
import { TESTO_BOTTONE } from "@content/pacchetto-2027";
import { ESEMPIO, risultatiVeri, TESTI_RISULTATI as T } from "@content/risultati";
import { GraficoRisultati } from "./GraficoRisultati";

/**
 * 4. Risultati. Con almeno un risultato vero (content/risultati.ts: ogni campo compilato e permesso del cliente)
 * mostra "Numeri che salgono": un grafico enorme per cliente, con valore finale, periodo e fonte.
 * Finché non ce n'è nessuno, mostra il grafico dell'area riservata con dati di esempio, dichiarati come tali:
 * niente aziende, percentuali o importi inventati.
 */
export function Risultati({ prenota }: { prenota: string }) {
  const veri = risultatiVeri();
  const esempio = veri.length === 0;
  return (
    <section id="risultati" aria-labelledby="p27-risultati" className="p27-risultati scroll-mt-[var(--nav-h)] border-t-2 border-ink py-14 lg:py-24">
      <Container>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 id="p27-risultati" className="p27-h2 max-w-[13ch]" data-entra>
            {esempio ? T.titoloEsempio : T.titolo}
          </h2>
          {esempio && <p className="max-w-[34ch] text-[18px] font-medium leading-snug lg:pb-3 lg:text-[20px]">{T.testoEsempio}</p>}
        </div>
      </Container>

      {esempio ? (
        <div className="p27-gr-blocco mt-8 lg:mt-12">
          <GraficoRisultati serie={ESEMPIO} etichetta={T.avvisoEsempio} />
          <Container>
            <p className="p27-gr-nota">
              <b>{T.avvisoEsempio}.</b> Non sono numeri di un cliente. {T.avviso}
            </p>
          </Container>
        </div>
      ) : (
        veri.map((r, i) => (
          <div key={i} className="p27-gr-blocco mt-8 lg:mt-12">
            <Container>
              <p className="font-display text-[clamp(24px,1rem+1.6vw,40px)] uppercase leading-none">
                {r.cliente} · {r.misura}
              </p>
            </Container>
            <GraficoRisultati serie={[{ id: `r${i}`, nome: r.misura, unita: r.unita, punti: r.punti }]} finale />
            <Container>
              <p className="p27-gr-nota">
                <b>{r.periodo}.</b> Fonte: {r.fonte}. {T.avviso}
              </p>
            </Container>
          </div>
        ))
      )}

      <Container className="mt-10 lg:mt-14">
        <a href={prenota} className="p27-tasto w-full sm:w-auto" data-stile="pieno" data-track="click_cta" data-track-posizione="risultati">
          {TESTO_BOTTONE}
        </a>
      </Container>
    </section>
  );
}
