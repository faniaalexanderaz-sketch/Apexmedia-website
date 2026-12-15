import type { Metadata } from "next";

export const metadata: Metadata = { title: "Note legali e privacy (demo)" };

export default function NoteLegali() {
  return (
    <article className="contenitore max-w-3xl py-16 md:py-24">
      <p className="occhiello">Documento dimostrativo</p>
      <h1 className="titolo-2 mt-3">Note legali e privacy</h1>
      <p className="mt-6 rounded-[6px] border border-mattone/40 bg-carta p-5">
        <strong>Attenzione: questa pagina è un esempio.</strong> Credito Cittadella non esiste: non è iscritta ad alcun albo, non ha codice ABI, partita IVA o
        capitale sociale. I testi qui sotto mostrano solo come sarebbe impaginata la pagina.
      </p>
      <div className="mt-10 space-y-8 text-[1.0625rem] leading-relaxed">
        <section>
          <h2 className="titolo-3">Chi ha fatto questo sito</h2>
          <p className="mt-2">Apex Media, come progetto del proprio portfolio. Per informazioni: infoapex.eu.</p>
        </section>
        <section>
          <h2 className="titolo-3">Quali dati raccogliamo</h2>
          <p className="mt-2">
            Nessuno. Prenotazioni, ticket, calcoli e preferenze restano nella memoria del tuo browser (localStorage) e non vengono inviati. Puoi cancellarli
            svuotando i dati del sito dalle impostazioni del browser. Non usiamo cookie di profilazione né strumenti di analisi.
          </p>
        </section>
        <section>
          <h2 className="titolo-3">Trasparenza bancaria (esempio)</h2>
          <p className="mt-2">
            In un sito vero qui trovi i fogli informativi, la guida sui reclami, i riferimenti all&apos;Arbitro Bancario Finanziario e il TAEG dei prodotti. Tassi e
            importi di questo sito sono inventati.
          </p>
        </section>
      </div>
    </article>
  );
}
