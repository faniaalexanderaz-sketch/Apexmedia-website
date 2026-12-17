"use client";
/* Pagine 1–4: indice, pagina dati, consulenti, servizi. */
import { AGENZIA, CONSULENTI, METODO, SERVIZI, type IdConsulente } from "@data/agenzia";
import { PAGINE, indiceDi, type IdPagina } from "@data/pagine";
import { usaLibro, vaiAPagina } from "@/lib/libro";
import { duePosti } from "@/lib/formati";
import { Foto } from "./comuni";
import { usaAppuntamento } from "./stato";

const VOCI_INDICE: { pagina: IdPagina; titolo: string; testo: string }[] = [
  { pagina: "dati", titolo: "Pagina dati", testo: "Sede, orari, autorizzazione" },
  { pagina: "consulenti", titolo: "Consulenti e servizi", testo: "Tre persone, cinque servizi" },
  { pagina: "visti-1", titolo: "Viaggi", testo: "Otto itinerari con il programma giorno per giorno" },
  { pagina: "nozze", titolo: "Viaggi di nozze", testo: "Progetto del viaggio e lista nozze a quote" },
  { pagina: "gruppi", titolo: "Tour di gruppo", testo: "Sette partenze accompagnate nel 2027" },
  { pagina: "su-misura", titolo: "Su misura e preventivo", testo: "Richiesta in cinque passi, risposta entro 48 ore lavorative" },
  { pagina: "sede", titolo: "Appuntamento", testo: "In agenzia o in videochiamata, 45 minuti" },
  { pagina: "note", titolo: "Note", testo: "Condizioni della dimostrazione, crediti, le vostre richieste" },
];

/* come si sfoglia: dipende da cosa c'è sullo schermo */
function ComeSiSfoglia() {
  const modo = usaLibro((s) => s.modo);
  const colonna = usaLibro((s) => s.colonna);
  if (colonna) return <p className="demo-nota">Le pagine sono in colonna: si scorrono dall&apos;alto in basso. Le voci dell&apos;indice portano alle sezioni.</p>;
  if (modo === "singola")
    return (
      <p className="demo-nota">
        Si sfoglia con le frecce in fondo alla pagina o trascinando la pagina di lato.
        <br />
        Le linguette colorate in alto portano alle sezioni.
      </p>
    );
  return (
    <p className="demo-nota">
      Si sfoglia con la rotella, con i tasti ← →, o trascinando il bordo esterno della pagina.
      <br />
      Le linguette colorate a destra portano alle sezioni.
    </p>
  );
}

export function Indice() {
  return (
    <>
      <p className="eti">
        {AGENZIA.ragione} · {AGENZIA.licenza}
      </p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Indice
      </h2>
      <ol className="indice" style={{ marginTop: "2.2em" }}>
        {VOCI_INDICE.map((v) => (
          <li key={v.pagina}>
            <button type="button" onClick={() => void vaiAPagina(v.pagina)}>
              <span className="mono num">{duePosti(indiceDi(v.pagina) + 1)}</span>
              <span className="voce">
                <span className="t-3">{v.titolo}</span>
                <span className="txt-p tenue">{v.testo}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="spinta" />
      <ComeSiSfoglia />
    </>
  );
}

export function Dati() {
  return (
    <>
      <div className="fila fine-riga">
        <p className="eti">Pagina dati</p>
        <p className="eti">Tipo A · N. {AGENZIA.codice}</p>
      </div>
      <hr className="riga" style={{ marginTop: "0.8em" }} />
      <div className="dati-testa">
        <Foto
          nome="agenzia-vetrina"
          className="cornice-foto"
          sizes="(max-width: 699px) 40vw, 240px"
          didascalia="Ingresso"
        />
        <dl className="voci">
          <div>
            <dt className="eti">Denominazione</dt>
            <dd className="t-3">{AGENZIA.ragione}</dd>
          </div>
          <div>
            <dt className="eti">Fondata</dt>
            <dd className="mono">
              {AGENZIA.fondazione}, da {AGENZIA.fondatore}
            </dd>
          </div>
          <div>
            <dt className="eti">Direzione tecnica</dt>
            <dd className="mono">Sig.ra Laura Ghilardi, dal 1994</dd>
          </div>
          <div>
            <dt className="eti">Autorizzazione</dt>
            <dd className="mono">{AGENZIA.licenza}</dd>
          </div>
        </dl>
      </div>
      <dl className="voci" style={{ marginTop: "1.6em" }}>
        <div>
          <dt className="eti">Sede</dt>
          <dd className="mono">
            {AGENZIA.via}, {AGENZIA.cap} {AGENZIA.citta} ({AGENZIA.provincia})
          </dd>
        </div>
        {AGENZIA.orari.map((o) => (
          <div key={o.giorni} className="voce-due">
            <dt className="eti">{o.giorni}</dt>
            <dd className="mono">{o.ore}</dd>
          </div>
        ))}
        <div className="voce-due">
          <dt className="eti">Telefono</dt>
          <dd className="mono">
            <a href={`tel:${AGENZIA.telefonoLink}`}>{AGENZIA.telefono}</a>
          </dd>
        </div>
        <div className="voce-due">
          <dt className="eti">Posta</dt>
          <dd className="mono">{AGENZIA.email}</dd>
        </div>
        <div>
          <dt className="eti">Garanzie</dt>
          <dd className="mono">{AGENZIA.garanzia}</dd>
        </div>
      </dl>
      <div className="spinta" />
      <p className="mrz" aria-hidden="true">
        A&lt;ITAGHILARDI&lt;&lt;VIAGGI&lt;&lt;SRL&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        <br />
        GV1986AL&lt;4ITA8603154&lt;PIAZZA&lt;GARIBALDI&lt;31&lt;&lt;06
      </p>
    </>
  );
}

export function Consulenti() {
  const scegli = usaAppuntamento((s) => s.imposta);
  const prenota = (id: IdConsulente) => {
    scegli({ consulente: id });
    void vaiAPagina("appuntamento");
  };
  return (
    <>
      <p className="eti">Consulenti</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Tre persone. <em>Ogni pratica ha un solo referente.</em>
      </h2>
      <ul className="consulenti">
        {CONSULENTI.map((c) => (
          <li key={c.id}>
            <span className="sigla mono" aria-hidden="true">
              {c.sigla}
            </span>
            <div>
              <h3 className="t-3">
                {c.titolo} {c.nome}
              </h3>
              <p className="eti" style={{ marginTop: "0.25em" }}>
                {c.ruolo} · in agenzia dal {c.dal}
              </p>
              <p className="txt-p" style={{ marginTop: "0.5em" }}>
                {c.segue}
              </p>
              <p className="demo-nota" style={{ marginTop: "0.35em" }}>
                {c.lingue}. {c.riceve}
              </p>
              <button type="button" className="lnk" onClick={() => prenota(c.id)}>
                Prenota un colloquio con {c.titolo === "Sig." ? "il" : "la"} {c.titolo} {c.nome.split(" ")[1]}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Servizi() {
  return (
    <>
      <p className="eti">Servizi</p>
      <h2 className="t-2" style={{ marginTop: "0.45em" }}>
        Cinque servizi
      </h2>
      <ul className="servizi" style={{ marginTop: "1.6em" }}>
        {SERVIZI.map((s) => (
          <li key={s.voce}>
            <h3 className="t-3">{s.voce}</h3>
            <p className="txt-p">{s.testo}</p>
            <button type="button" className="lnk" onClick={() => void vaiAPagina(s.pagina)} aria-label={`${s.voce}: vai a pagina ${indiceDi(s.pagina) + 1}, ${PAGINE[indiceDi(s.pagina)].titolo}`}>
              Pagina {duePosti(indiceDi(s.pagina) + 1)}
            </button>
          </li>
        ))}
      </ul>
      <Foto nome="agenzia-consulente" style={{ marginTop: "1.4em", flex: "1 1 0", minHeight: "8em" }} className="solo-d" sizes="(max-width: 999px) 90vw, 480px" fuoco="50% 62%" didascalia="Revisione di una proposta" />
      <p className="eti" style={{ margin: "1.2em 0 0.6em" }}>
        Tempi della consulenza
      </p>
      <ol className="tempi">
        {METODO.map((m) => (
          <li key={m.titolo}>
            <span className="mono">{m.tempo}</span>
            <span className="txt-p">{m.titolo}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
