import type { Metadata } from "next";
import { SITO } from "@/config/site";
import { contenuti } from "@/lib/contenuti";
import { Segnaposto } from "@/components/ui/Segnaposto";

/* Titolo e introduzione li può cambiare la titolare; il testo legale resta qui nel codice. */

export async function metadatiPrivacy(anteprima?: string): Promise<Metadata> {
  const c = await contenuti(anteprima);
  return {
    title: c.t("privacy.google.titolo"),
    description: c.t("privacy.google.descrizione"),
    alternates: { canonical: "/privacy" },
  };
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="titolo-voce mt-12 mb-4">{children}</h2>;

export async function PaginaPrivacy({ anteprima }: { anteprima?: string }) {
  const c = await contenuti(anteprima);
  const { isPlus, comune } = c;
  return (
    <article id="privacy" className="contenitore pt-10 pb-24 md:pt-16 md:pb-32">
      <p className="sopratitolo">{c.t("privacy.testo.sopra")}</p>
      <h1 className="titolo-pagina mt-6 !text-[clamp(2.4rem,1.5rem+4vw,4.5rem)]">{c.t("privacy.testo.titolo")}</h1>

      <div className="mt-10 max-w-[38em] [&_a]:font-medium [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
        <p className="testo-grande">{c.t("privacy.testo.introduzione")}</p>

        <H2>Chi tratta i dati</H2>
        <p>
          Il titolare del trattamento è {SITO.ragioneSociale}, {c.indirizzoInRiga} ({comune.provincia}), P. IVA {SITO.piva}. Per
          qualsiasi domanda sui tuoi dati scrivi a{" "}
          <a href={`mailto:${comune.email}`} className="link">
            {comune.email}
          </a>
          .
        </p>

        <H2>Quali dati raccogliamo</H2>
        <ul>
          <li>Il nome e il numero di telefono che scrivi nel modulo.</li>
          <li>Se li indichi: il nome della tua attività, quando preferisci essere richiamato e la descrizione del problema.</li>
          <li>Il tipo di richiesta (registratore di cassa, calcolatrice o altro).</li>
          <li>La pagina da cui hai inviato il modulo e, se sei arrivato da una pubblicità, il nome della campagna.</li>
          {isPlus && <li>Se chiedi informazioni su un prodotto: il modello che ti interessa.</li>}
          {isPlus && (
            <li>
              Se chiedi il promemoria della verificazione periodica: nome, numero di telefono, nome dell’attività e data dell’ultima
              verifica del registratore di cassa.
            </li>
          )}
        </ul>

        <H2>Perché li usiamo</H2>
        <p>
          Solo per richiamarti e rispondere alla tua richiesta di assistenza o di informazioni. La base giuridica è l’esecuzione di misure
          precontrattuali adottate su tua richiesta (art. 6, par. 1, lett. b del Regolamento UE 2016/679). Non usiamo i tuoi dati per
          newsletter o pubblicità e non li cediamo ad altri.
        </p>
        {isPlus && (
          <p>
            I dati del promemoria li usiamo solo per contattarti prima che scada la verifica del tuo registratore, come ci hai chiesto. Puoi
            farti togliere dall’elenco in qualsiasi momento scrivendo a{" "}
            <a href={`mailto:${comune.email}`} className="link">
              {comune.email}
            </a>
            .
          </p>
        )}

        <H2>Per quanto tempo li conserviamo</H2>
        <p>
          <Segnaposto>periodo di conservazione delle richieste, da decidere con la titolare (es. 12 mesi dall’ultima richiesta)</Segnaposto>
        </p>

        <H2>Chi ci aiuta a gestirli</H2>
        <p>Per far funzionare il sito usiamo due fornitori, che trattano i dati per nostro conto:</p>
        <ul>
          <li>Vercel Inc., che ospita il sito e il database in cui sono salvate le richieste;</li>
          <li>Resend (Plus Five Five, Inc.), che ci consegna l’email di avviso quando arriva una richiesta.</li>
        </ul>
        <p>
          <Segnaposto>
            verifica legale da completare: nomine a responsabile del trattamento e garanzie per il trasferimento dei dati fuori dall’Unione
            europea
          </Segnaposto>
        </p>

        <H2>Cookie e statistiche</H2>
        <p>
          Questo sito non usa cookie di profilazione. Le statistiche di visita sono raccolte con Vercel Analytics, che non usa cookie e non
          permette di riconoscere chi visita il sito. La mappa nella pagina «Chi siamo» è di Google e si carica solo se premi «Mostra la
          mappa»: da quel momento Google può usare i suoi cookie.
        </p>

        <H2>I tuoi diritti</H2>
        <p>
          Puoi chiederci in qualsiasi momento di sapere quali dati abbiamo su di te, di correggerli, di cancellarli o di limitarne l’uso, e
          puoi opporti al trattamento. Basta scrivere a{" "}
          <a href={`mailto:${comune.email}`} className="link">
            {comune.email}
          </a>
          . Se ritieni che i tuoi dati siano trattati in modo scorretto puoi presentare un reclamo al Garante per la protezione dei dati
          personali (
          <a href="https://www.garanteprivacy.it" className="link" rel="noopener" target="_blank">
            garanteprivacy.it
          </a>
          ).
        </p>

        <p className="mono !mt-12 text-[13px] uppercase tracking-[0.08em] text-[color:var(--testo-2)]">Ultimo aggiornamento: dicembre 2026</p>
      </div>
    </article>
  );
}
