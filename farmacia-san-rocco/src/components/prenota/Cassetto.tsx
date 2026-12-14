"use client";

import { gsap } from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SERVIZI, type Servizio } from "@/lib/dati";
import { chiave, GIORNI, GIORNI_BREVI, MESI, min, nomeData, adesso, type Data } from "@/lib/orari";
import {
  codicePrenotazione,
  controllaNome,
  controllaTelefono,
  fileCalendario,
  prossimiGiorni,
} from "@/lib/prenotazione";
import { Croce } from "../Croce";
import { ICONE_SERVIZI, IconaCalendario, IconaChiudi, IconaIndietro } from "../Icone";
import { usePrenotazione, type Passo } from "./Contesto";

const ETICHETTE = ["Servizio", "Giorno e ora", "I tuoi dati", "Riepilogo"];

const daChiave = (k: string): Data => {
  const [y, m, d] = k.split("-").map(Number);
  return { y, m, d };
};

const riduciMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Cassetto() {
  const { aperto, stato, aggiorna, chiudi, ricomincia, origine } = usePrenotazione();
  const dialogo = useRef<HTMLDialogElement>(null);
  const pannello = useRef<HTMLDivElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const titoloPasso = useRef<HTMLHeadingElement>(null);
  const passoPrima = useRef<Passo>(stato.passo);
  const [invio, setInvio] = useState(false);

  const servizio = SERVIZI.find((s) => s.id === stato.servizio) ?? null;

  // Apertura e chiusura animate del <dialog> nativo (focus intrappolato ed Esc gratis).
  useEffect(() => {
    const d = dialogo.current;
    const p = pannello.current;
    if (!d || !p) return;
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const ridotto = riduciMovimento();
    if (aperto && !d.open) {
      d.showModal();
      document.documentElement.classList.add("bloccato");
      if (!ridotto) {
        gsap.fromTo(
          p,
          mobile ? { yPercent: 100 } : { xPercent: 100 },
          { yPercent: 0, xPercent: 0, duration: 0.55, ease: "expo.out" },
        );
        gsap.fromTo(d, { "--velo": 0 }, { "--velo": 1, duration: 0.4 });
      }
      requestAnimationFrame(() => titoloPasso.current?.focus());
    } else if (!aperto && d.open) {
      const fine = () => {
        d.close();
        document.documentElement.classList.remove("bloccato");
        origine.current?.focus?.();
      };
      if (ridotto) return fine();
      gsap.to(p, {
        ...(mobile ? { yPercent: 100 } : { xPercent: 100 }),
        duration: 0.35,
        ease: "power2.in",
        onComplete: fine,
      });
      gsap.to(d, { "--velo": 0, duration: 0.3 });
    }
  }, [aperto, origine]);

  // Transizione morbida tra i passi, nella direzione giusta.
  useEffect(() => {
    const dir = stato.passo >= passoPrima.current ? 1 : -1;
    const cambiato = stato.passo !== passoPrima.current;
    passoPrima.current = stato.passo;
    if (!cambiato) return;
    corpo.current?.scrollTo({ top: 0 });
    titoloPasso.current?.focus({ preventScroll: true });
    if (riduciMovimento() || !corpo.current) return;
    gsap.fromTo(
      corpo.current.children,
      { x: 28 * dir, autoAlpha: 0 },
      { x: 0, autoAlpha: 1, duration: 0.42, ease: "power3.out", stagger: 0.04, clearProps: "transform,opacity,visibility" },
    );
  }, [stato.passo]);

  const vai = useCallback((passo: Passo) => aggiorna({ passo }), [aggiorna]);

  const chiudiDaVelo = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogo.current) chiudi();
  };

  const conferma = () => {
    if (!servizio || !stato.giorno || !stato.ora) return;
    setInvio(true);
    const attesa = riduciMovimento() ? 300 : 1100;
    window.setTimeout(() => {
      setInvio(false);
      aggiorna({ codice: codicePrenotazione(daChiave(stato.giorno!)), passo: 5 });
    }, attesa);
  };

  const passoTesto = stato.passo <= 4 ? `Passo ${stato.passo} di 4: ${ETICHETTE[stato.passo - 1]}` : "Prenotazione fatta";

  return (
    <dialog
      ref={dialogo}
      className="cassetto"
      aria-labelledby="cassetto-titolo"
      onCancel={(e) => {
        e.preventDefault();
        chiudi();
      }}
      onClick={chiudiDaVelo}
    >
      <div className="cassetto-pannello" ref={pannello}>
        <div className="cassetto-testa">
          <div className="cassetto-riga">
            {stato.passo > 1 && stato.passo < 5 ? (
              <button type="button" className="tasto-icona" onClick={() => vai((stato.passo - 1) as Passo)}>
                <IconaIndietro size={22} />
                <span className="sr-only">Torna a: {ETICHETTE[stato.passo - 2]}</span>
              </button>
            ) : (
              <span className="tasto-segnaposto" />
            )}
            <p id="cassetto-titolo" className="cassetto-titolo">
              {stato.passo < 5 ? "Prenota un servizio" : "Prenotazione fatta"}
            </p>
            <button type="button" className="tasto-icona" onClick={chiudi}>
              <IconaChiudi size={22} />
              <span className="sr-only">Chiudi la prenotazione</span>
            </button>
          </div>
          {stato.passo < 5 && (
            <ol className="avanzamento" aria-label="Avanzamento">
              {ETICHETTE.map((e, i) => (
                <li
                  key={e}
                  className={i + 1 < stato.passo ? "fatto" : i + 1 === stato.passo ? "attuale" : undefined}
                  aria-current={i + 1 === stato.passo ? "step" : undefined}
                >
                  <span className="avanzamento-barra" aria-hidden />
                  <span className="avanzamento-etichetta">{e}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="sr-only" aria-live="polite">
            {passoTesto}
          </p>
        </div>

        <div className="cassetto-corpo" ref={corpo}>
          {stato.passo === 1 && <PassoServizio titolo={titoloPasso} />}
          {stato.passo === 2 && servizio && <PassoGiorno titolo={titoloPasso} servizio={servizio} />}
          {stato.passo === 3 && servizio && <PassoDati titolo={titoloPasso} servizio={servizio} />}
          {stato.passo === 4 && servizio && (
            <PassoRiepilogo titolo={titoloPasso} servizio={servizio} invio={invio} onConferma={conferma} />
          )}
          {stato.passo === 5 && servizio && (
            <PassoFatto titolo={titoloPasso} servizio={servizio} onChiudi={chiudi} onAltra={ricomincia} />
          )}
        </div>
      </div>
    </dialog>
  );
}

type TitoloRef = { titolo: React.RefObject<HTMLHeadingElement | null> };

/* ---------- Passo 1: servizio ---------- */

function PassoServizio({ titolo }: TitoloRef) {
  const { stato, aggiorna } = usePrenotazione();
  return (
    <>
      <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
        Cosa ti serve?
      </h2>
      <p className="passo-aiuto">Il prezzo è quello che paghi al banco, dopo.</p>
      <ul className="scelta-servizi">
        {SERVIZI.map((s) => {
          const Icona = ICONE_SERVIZI[s.id];
          const scelto = stato.servizio === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`scelta-servizio${scelto ? " scelto" : ""}`}
                aria-pressed={scelto}
                onClick={() =>
                  aggiorna(
                    scelto ? { passo: 2 } : { servizio: s.id, giorno: null, ora: null, passo: 2 },
                  )
                }
              >
                <Icona size={30} />
                <span className="scelta-testo">
                  <span className="scelta-nome">{s.nome}</span>
                  <span className="scelta-meta">
                    {s.durata} min{s.nota ? ` · ${s.nota}` : ""}
                  </span>
                </span>
                <span className="scelta-prezzo">{s.prezzoTesto}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---------- Passo 2: giorno e ora ---------- */

function PassoGiorno({ titolo, servizio }: TitoloRef & { servizio: Servizio }) {
  const { stato, aggiorna } = usePrenotazione();
  const [errore, setErrore] = useState<string | null>(null);
  // Calcolato una volta all'apertura del passo: gli slot non cambiano sotto le dita.
  const [giorni] = useState(() => prossimiGiorni(servizio));
  const oggi = useMemo(() => adesso().data, []);
  const primoLibero = giorni.find((g) => !g.motivo);
  const giornoScelto = giorni.find((g) => chiave(g.data) === stato.giorno) ?? primoLibero;

  const mattina = giornoScelto?.slot.filter((s) => min(s.ora) < 14 * 60) ?? [];
  const pomeriggio = giornoScelto?.slot.filter((s) => min(s.ora) >= 14 * 60) ?? [];
  const liberi = giornoScelto?.slot.filter((s) => s.libero).length ?? 0;

  const avanti = () => {
    if (!stato.ora || !stato.giorno) {
      setErrore("Scegli un orario libero per continuare.");
      return;
    }
    aggiorna({ passo: 3 });
  };

  const Slot = ({ ora, libero }: { ora: string; libero: boolean }) => {
    const scelto = stato.ora === ora && stato.giorno === (giornoScelto && chiave(giornoScelto.data));
    return (
      <li>
        <button
          type="button"
          className={`slot${scelto ? " scelto" : ""}`}
          disabled={!libero}
          aria-pressed={scelto}
          onClick={() => {
            setErrore(null);
            aggiorna({ giorno: chiave(giornoScelto!.data), ora });
          }}
        >
          {ora}
          {!libero && <span className="sr-only"> occupato</span>}
        </button>
      </li>
    );
  };

  return (
    <>
      <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
        Quando passi?
      </h2>
      <p className="passo-aiuto">
        {servizio.nome}, {servizio.durata} minuti{servizio.nota ? `. ${servizio.nota}` : ""}.
      </p>

      <fieldset className="giorni">
        <legend className="mini-etichetta">Giorno, nei prossimi 14</legend>
        <div className="giorni-griglia">
          {giorni.map((g, i) => {
            const k = chiave(g.data);
            const scelto = giornoScelto && chiave(giornoScelto.data) === k;
            const mostraMese = i === 0 || g.data.d === 1;
            const nome = `${GIORNI[new Date(Date.UTC(g.data.y, g.data.m - 1, g.data.d)).getUTCDay()]} ${g.data.d} ${MESI[g.data.m - 1]}`;
            return (
              <button
                key={k}
                type="button"
                className={`giorno${scelto ? " scelto" : ""}`}
                disabled={!!g.motivo}
                aria-pressed={!!scelto}
                aria-label={g.motivo ? `${nome}: ${g.motivo.toLowerCase()}` : nome}
                title={g.motivo}
                onClick={() => {
                  setErrore(null);
                  aggiorna({ giorno: k, ora: stato.giorno === k ? stato.ora : null });
                }}
              >
                <span className="giorno-sett">{GIORNI_BREVI[new Date(Date.UTC(g.data.y, g.data.m - 1, g.data.d)).getUTCDay()]}</span>
                <span className="giorno-num">{g.data.d}</span>
                <span className="giorno-mese">{mostraMese ? MESI[g.data.m - 1].slice(0, 3) : g.motivo ? "—" : " "}</span>
              </button>
            );
          })}
        </div>
        <p className="giorni-nota">I giorni barrati sono chiusi o senza {servizio.nome.toLowerCase()}.</p>
      </fieldset>

      {giornoScelto ? (
        <div className="orari-slot">
          <p className="mini-etichetta" aria-live="polite">
            {nomeData(giornoScelto.data, oggi).replace(/^./, (c) => c.toUpperCase())}: {liberi}{" "}
            {liberi === 1 ? "orario libero" : "orari liberi"}
          </p>
          {[
            { nome: "Mattina", lista: mattina },
            { nome: "Pomeriggio", lista: pomeriggio },
          ]
            .filter((x) => x.lista.length)
            .map((x) => (
              <div key={x.nome} className="fascia">
                <p className="fascia-nome">{x.nome}</p>
                <ul className="slot-griglia" aria-label={`Orari del ${x.nome.toLowerCase()}`}>
                  {x.lista.map((s) => (
                    <Slot key={s.ora} {...s} />
                  ))}
                </ul>
              </div>
            ))}
          <p className="legenda-slot">
            <span className="slot-esempio" aria-hidden>
              9:40
            </span>{" "}
            = già prenotato
          </p>
        </div>
      ) : (
        <p className="vuoto">
          Nei prossimi 14 giorni non ci sono posti per questo servizio. Chiamaci allo 0131 254 187: troviamo un buco.
        </p>
      )}

      <div className="cassetto-azioni">
        {errore && (
          <p className="errore" role="alert">
            {errore}
          </p>
        )}
        <button type="button" className="btn btn-corallo btn-pieno" onClick={avanti}>
          {stato.ora && stato.giorno ? `Continua con le ${stato.ora}` : "Continua"}
        </button>
      </div>
    </>
  );
}

/* ---------- Passo 3: dati ---------- */

function PassoDati({ titolo, servizio }: TitoloRef & { servizio: Servizio }) {
  const { stato, aggiorna } = usePrenotazione();
  const [toccati, setToccati] = useState<Record<string, boolean>>({});
  const nomeRef = useRef<HTMLInputElement>(null);
  const telRef = useRef<HTMLInputElement>(null);
  const privRef = useRef<HTMLInputElement>(null);

  const errori = {
    nome: controllaNome(stato.nome),
    telefono: controllaTelefono(stato.telefono),
    privacy: stato.privacy ? null : "Serve il tuo consenso per gestire l’appuntamento.",
  };
  const mostra = (k: keyof typeof errori) => (toccati[k] ? errori[k] : null);

  const avanti = () => {
    setToccati({ nome: true, telefono: true, privacy: true });
    if (errori.nome) return nomeRef.current?.focus();
    if (errori.telefono) return telRef.current?.focus();
    if (errori.privacy) return privRef.current?.focus();
    aggiorna({ passo: 4 });
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        avanti();
      }}
    >
      <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
        A chi intestiamo l’appuntamento?
      </h2>
      <p className="passo-aiuto">Ti chiamiamo solo se l’orario cambia. Niente pubblicità.</p>

      <div className={`campo${mostra("nome") ? " con-errore" : ""}`}>
        <label htmlFor="p-nome">Nome e cognome</label>
        <input
          ref={nomeRef}
          id="p-nome"
          name="name"
          autoComplete="name"
          value={stato.nome}
          onChange={(e) => aggiorna({ nome: e.target.value })}
          onBlur={() => setToccati((t) => ({ ...t, nome: true }))}
          aria-invalid={!!mostra("nome")}
          aria-describedby={mostra("nome") ? "e-nome" : undefined}
        />
        {mostra("nome") && (
          <p id="e-nome" className="campo-errore">
            {mostra("nome")}
          </p>
        )}
      </div>

      <div className={`campo${mostra("telefono") ? " con-errore" : ""}`}>
        <label htmlFor="p-tel">Telefono</label>
        <input
          ref={telRef}
          id="p-tel"
          name="tel"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="347 123 4567"
          value={stato.telefono}
          onChange={(e) => aggiorna({ telefono: e.target.value })}
          onBlur={() => setToccati((t) => ({ ...t, telefono: true }))}
          aria-invalid={!!mostra("telefono")}
          aria-describedby={mostra("telefono") ? "e-tel" : undefined}
        />
        {mostra("telefono") && (
          <p id="e-tel" className="campo-errore">
            {mostra("telefono")}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="p-note">
          Note per il farmacista <span className="facoltativo">facoltativo</span>
        </label>
        <textarea
          id="p-note"
          rows={3}
          maxLength={300}
          value={stato.note}
          placeholder={servizio.id === "lobi" ? "Es. foratura per mia figlia di 7 anni" : "Es. prendo già un farmaco per la pressione"}
          onChange={(e) => aggiorna({ note: e.target.value })}
          aria-describedby="n-note"
        />
        <p id="n-note" className="campo-nota">
          {300 - stato.note.length} caratteri rimasti
        </p>
      </div>

      <div className={`campo-spunta${mostra("privacy") ? " con-errore" : ""}`}>
        <input
          ref={privRef}
          id="p-priv"
          type="checkbox"
          checked={stato.privacy}
          onChange={(e) => {
            aggiorna({ privacy: e.target.checked });
            setToccati((t) => ({ ...t, privacy: true }));
          }}
          aria-invalid={!!mostra("privacy")}
          aria-describedby={mostra("privacy") ? "e-priv" : undefined}
        />
        <label htmlFor="p-priv">
          Usate nome e telefono solo per questo appuntamento. Li cancelliamo dopo 30 giorni.
        </label>
        {mostra("privacy") && (
          <p id="e-priv" className="campo-errore">
            {mostra("privacy")}
          </p>
        )}
      </div>

      <div className="cassetto-azioni">
        <button type="submit" className="btn btn-corallo btn-pieno">
          Vai al riepilogo
        </button>
      </div>
    </form>
  );
}

/* ---------- Passo 4: riepilogo ---------- */

function PassoRiepilogo({
  titolo,
  servizio,
  invio,
  onConferma,
}: TitoloRef & { servizio: Servizio; invio: boolean; onConferma: () => void }) {
  const { stato, aggiorna } = usePrenotazione();
  const data = daChiave(stato.giorno!);
  const righe: { t: string; v: string; passo: Passo }[] = [
    { t: "Servizio", v: `${servizio.nome} · ${servizio.durata} min`, passo: 1 },
    { t: "Quando", v: `${nomeData(data)} alle ${stato.ora}`, passo: 2 },
    { t: "Nome", v: stato.nome.trim(), passo: 3 },
    { t: "Telefono", v: stato.telefono.trim(), passo: 3 },
  ];
  if (stato.note.trim()) righe.push({ t: "Note", v: stato.note.trim(), passo: 3 });

  return (
    <>
      <h2 className="passo-titolo" ref={titolo} tabIndex={-1}>
        Controlla e conferma
      </h2>
      <dl className="riepilogo">
        {righe.map((r) => (
          <div key={r.t}>
            <dt>{r.t}</dt>
            <dd>{r.v}</dd>
            <button type="button" className="link-modifica" onClick={() => aggiorna({ passo: r.passo })}>
              Modifica<span className="sr-only"> {r.t.toLowerCase()}</span>
            </button>
          </div>
        ))}
      </dl>
      <div className="da-pagare">
        <span>Da pagare in farmacia</span>
        <strong>{servizio.prezzoTesto}</strong>
      </div>
      <p className="passo-aiuto">
        <strong>Cosa portare:</strong> {servizio.portare}
      </p>
      <div className="cassetto-azioni">
        {invio ? (
          <div className="invio" role="status">
            <Croce size={36} className="croce-carica" colori={["#2F5D50", "#2F5D50", "#E8735A", "#2F5D50", "#2F5D50"]} />
            <span>Fissiamo l’appuntamento…</span>
          </div>
        ) : (
          <button type="button" className="btn btn-corallo btn-pieno" onClick={onConferma}>
            Conferma prenotazione
          </button>
        )}
      </div>
    </>
  );
}

/* ---------- Fatto ---------- */

function PassoFatto({
  titolo,
  servizio,
  onChiudi,
  onAltra,
}: TitoloRef & { servizio: Servizio; onChiudi: () => void; onAltra: () => void }) {
  const { stato } = usePrenotazione();
  const data = daChiave(stato.giorno!);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (riduciMovimento() || !box.current) return;
    const moduli = box.current.querySelectorAll("[data-modulo]");
    const tl = gsap.timeline();
    tl.from(moduli, {
      scale: 0,
      transformOrigin: "50% 50%",
      duration: 0.5,
      ease: "back.out(2)",
      stagger: { each: 0.07, from: "center" },
    });
    tl.from(box.current.querySelectorAll(".conferma-entra"), { y: 14, autoAlpha: 0, stagger: 0.06, duration: 0.4 }, "-=0.2");
    return () => {
      tl.kill();
    };
  }, []);

  const scarica = () => {
    const testo = fileCalendario({ servizio, data, ora: stato.ora!, codice: stato.codice!, nome: stato.nome });
    const blob = new Blob([testo], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `farmacia-san-rocco-${stato.codice}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="conferma" ref={box}>
      <Croce size={64} colori={["#F4D58D", "#E8735A", "#2F5D50", "#E8735A", "#F4D58D"]} />
      <h2 className="passo-titolo conferma-entra" ref={titolo} tabIndex={-1}>
        Ti aspettiamo {nomeData(data)} alle {stato.ora}.
      </h2>
      <p className="conferma-entra">
        {servizio.nome}, in {servizio.durata} minuti. Passa al banco 5 minuti prima e di’ il tuo nome.
      </p>
      <div className="codice conferma-entra">
        <span>Codice prenotazione</span>
        <strong>{stato.codice}</strong>
      </div>
      <p className="passo-aiuto conferma-entra">
        <strong>Cosa portare:</strong> {servizio.portare}
      </p>
      <div className="cassetto-azioni conferma-entra">
        <button type="button" className="btn btn-corallo btn-pieno" onClick={scarica}>
          <IconaCalendario size={22} /> Aggiungi al calendario
        </button>
        <div className="conferma-secondari">
          <button type="button" className="link-modifica" onClick={onAltra}>
            Prenota un altro servizio
          </button>
          <button type="button" className="link-modifica" onClick={onChiudi}>
            Chiudi
          </button>
        </div>
      </div>
      <p className="nota-demo conferma-entra">Demo: nessuna prenotazione è stata inviata.</p>
    </div>
  );
}
