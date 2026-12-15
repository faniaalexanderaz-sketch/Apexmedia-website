"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FORMULE, PREFERENZE } from "@data/club";
import { useIdratato, useNegozio } from "@/lib/store";
import { codice } from "@/lib/ics";
import { euro } from "@/lib/soldi";

const PROSSIMA = (oggi = new Date()) => {
  const mesi = [3, 6, 9, 12];
  const m = oggi.getMonth() + 1;
  const prossimo = mesi.find((x) => x > m) ?? 3;
  const anno = prossimo > m ? oggi.getFullYear() : oggi.getFullYear() + 1;
  return `${["marzo", "giugno", "settembre", "dicembre"][mesi.indexOf(prossimo)]} ${anno}`;
};

export function Iscrizione() {
  const pronto = useIdratato((s) => s.pronto);
  const club = useNegozio((s) => s.club);
  const iscrivi = useNegozio((s) => s.iscrivi);
  const [formula, setFormula] = useState<string>("sei");
  const [preferenza, setPreferenza] = useState<string>("misto");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [eta, setEta] = useState(false);
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [prossima, setProssima] = useState("");
  const titolo = useRef<HTMLHeadingElement>(null);

  useEffect(() => setProssima(PROSSIMA()), []);
  useEffect(() => {
    if (club) titolo.current?.focus();
  }, [club]);

  if (!pronto) return <div className="min-h-[24rem]" />;

  if (club) {
    const f = FORMULE.find((x) => x.id === club.formula)!;
    return (
      <div className="max-w-[40rem]">
        <p className="occhiello text-vigna">Iscrizione registrata</p>
        <h2 ref={titolo} tabIndex={-1} className="titolo t-l mt-4 outline-none">
          Sei nel club, <span className="corsivo">{club.nome.split(" ")[0]}.</span>
        </h2>
        <p className="lead mt-5">
          {f.nome}, {PREFERENZE.find((p) => p.id === club.preferenza)?.nome.toLowerCase()}. La prima cassa parte a {prossima}. Codice socio{" "}
          <strong className="num text-inchiostro">{club.codice}</strong>.
        </p>
        <p className="mt-6 rounded-md border border-rosso/40 bg-rosso/5 p-4 text-[0.9375rem]">
          <strong>Demo: nessun abbonamento attivo e nessun addebito.</strong> L&apos;iscrizione resta solo su questo dispositivo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/visita" className="btn btn-rosso">
            Usa la degustazione per due
          </Link>
          <button type="button" className="btn btn-linea" onClick={() => useNegozio.setState({ club: null })}>
            Annulla l&apos;iscrizione
          </button>
        </div>
      </div>
    );
  }

  const invia = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (nome.trim().length < 2) er.nome = "Scrivi nome e cognome.";
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Controlla l'email.";
    if (!eta) er.eta = "Per iscriverti devi avere almeno 18 anni.";
    setErrori(er);
    if (Object.keys(er).length) {
      requestAnimationFrame(() => document.getElementById(`club-${Object.keys(er)[0]}`)?.focus());
      return;
    }
    iscrivi({ codice: codice("CL"), formula, preferenza, nome: nome.trim(), email: email.trim(), creata: new Date().toISOString() });
  };

  return (
    <form onSubmit={invia} noValidate className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <h2 className="titolo t-l">Iscriviti</h2>
        <fieldset className="mt-8">
          <legend className="mb-3 text-[0.875rem] font-medium">Quante bottiglie a trimestre</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {FORMULE.map((f) => (
              <label key={f.id} className="pillola">
                <input type="radio" name="formula" checked={formula === f.id} onChange={() => setFormula(f.id)} />
                <span className="!grid !items-start gap-1 !py-4">
                  <strong className="font-[family-name:var(--f-titolo)] text-[1.25rem] font-medium">{f.nome}</strong>
                  <em className="num not-italic">{euro(f.prezzo)} a trimestre</em>
                  <small className="text-[0.875rem] text-inchiostro-2">{f.testo}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-8">
          <legend className="mb-3 text-[0.875rem] font-medium">Cosa preferisci ricevere</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {PREFERENZE.map((p) => (
              <label key={p.id} className="pillola">
                <input type="radio" name="preferenza" checked={preferenza === p.id} onChange={() => setPreferenza(p.id)} />
                <span>{p.nome}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="grid content-start gap-5 lg:col-span-5 lg:col-start-8">
        <label className="campo">
          <span>Nome e cognome</span>
          <input id="club-nome" className="input" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={!!errori.nome} aria-describedby={errori.nome ? "clerr-nome" : undefined} />
          {errori.nome && <span id="clerr-nome" className="errore">{errori.nome}</span>}
        </label>
        <label className="campo">
          <span>Email</span>
          <input id="club-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errori.email} aria-describedby={errori.email ? "clerr-email" : undefined} />
          {errori.email && <span id="clerr-email" className="errore">{errori.email}</span>}
        </label>
        <label className="scelta">
          <input id="club-eta" type="checkbox" checked={eta} onChange={(e) => setEta(e.target.checked)} aria-invalid={!!errori.eta} aria-describedby={errori.eta ? "clerr-eta" : undefined} />
          <span>Confermo di avere almeno 18 anni.</span>
        </label>
        {errori.eta && <p id="clerr-eta" className="errore -mt-3 pl-8">{errori.eta}</p>}
        <button type="submit" className="btn btn-rosso">
          Iscriviti · {euro(FORMULE.find((f) => f.id === formula)!.prezzo)} a trimestre
        </button>
        <p className="text-[0.8125rem] text-inchiostro-2">
          Prima cassa a {prossima || "inizio trimestre"}. Salti un trimestre o smetti con un&apos;email. Demo: nessun addebito.
        </p>
      </div>
    </form>
  );
}
