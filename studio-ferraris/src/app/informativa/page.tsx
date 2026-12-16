import type { Metadata } from "next";
import { STUDIO } from "@data/studio";
import { Foto } from "@/components/Foto";
import { Colophon } from "@/components/Colophon";

export const metadata: Metadata = {
  title: "Informativa privacy",
  description: "Come lo Studio Legale Ferraris & Bianchi tratta i dati di chi prenota una prima consulenza.",
  alternates: { canonical: "/informativa" },
};

export default function Informativa() {
  return (
    <main className="secondaria">
      <article className="pagina griglia">
        <header className="articolo__testa" style={{ marginBottom: 48 }}>
          <span className="articolo__riga" aria-hidden="true" />
          <p className="articolo__numero etichetta" style={{ alignSelf: "center" }}>
            Reg. UE 2016/679
          </p>
          <div className="articolo__titoli">
            <h1 className="articolo__titolo" data-righe>
              Informativa privacy
            </h1>
            <p className="articolo__rubrica">Per chi prenota una prima consulenza (art. 13 GDPR)</p>
          </div>
        </header>
        <div className="testo-lungo">
          <p className="avviso" style={{ marginTop: 0 }}>
            Questa è una demo di Apex Media: lo studio non esiste e nessun dato viene inviato. Le prenotazioni restano solo nel tuo browser e puoi cancellarle
            svuotando i dati del sito. Il testo sotto mostra come sarebbe l&apos;informativa di uno studio vero.
          </p>
          <h2>Titolare del trattamento</h2>
          <p>
            {STUDIO.ragione}, {STUDIO.via}, {STUDIO.cap} {STUDIO.citta}.
          </p>
          <h2>Quali dati e perché</h2>
          <p>
            Nome, cognome, email, telefono e le poche righe che scegli di scrivere sulla questione. Li usiamo solo per fissare la consulenza, ricordartela e
            prepararla. La base giuridica è la richiesta che fai tu (art. 6, par. 1, lett. b GDPR).
          </p>
          <h2>Segreto professionale</h2>
          <p>
            Quello che racconti all&apos;avvocato è coperto dal segreto professionale: non viene comunicato a nessuno senza il tuo consenso, salvo gli obblighi
            di legge.
          </p>
          <h2>Per quanto tempo</h2>
          <p>
            Se non affidi l&apos;incarico, cancelliamo i dati della prenotazione entro 12 mesi. Se lo affidi, li conserviamo con il fascicolo per i tempi previsti
            dalla legge professionale.
          </p>
          <h2>I tuoi diritti</h2>
          <p>
            Puoi chiedere in ogni momento di vedere, correggere o cancellare i tuoi dati, limitarne l&apos;uso o opporti. Puoi anche presentare reclamo al
            Garante per la protezione dei dati personali.
          </p>
          <div style={{ margin: "56px 0 0" }}>
            <Foto nome="faldoni" alt="Scaffali d'archivio con faldoni e cartelle legate con lo spago, una scala di legno appoggiata" sizes="(max-width: 1099px) 100vw, 50vw" />
          </div>
        </div>
      </article>
      <Colophon />
    </main>
  );
}
