"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { deferSetup, gsap, useGSAP, MEDIA, enterAt } from "@/lib/gsap";
import { track } from "@/lib/track";
import { inviaConRisposta, inviaRichiesta, telefonoValido } from "@/lib/richiesta";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { serviceOptions, budgetOptions } from "@/data/contact";
import { site } from "@/data/site";

type Errors = Partial<Record<"nome" | "attivita" | "servizio" | "telefono", string>>;

const isServiceOption = (v: string): v is (typeof serviceOptions)[number] =>
  (serviceOptions as readonly string[]).includes(v);

export function buildMessage(d: {
  nome: string;
  attivita: string;
  servizio: string;
  budget: string;
  messaggio: string;
}) {
  const parts = [
    `Ciao Apex, sono ${d.nome.trim()} di ${d.attivita.trim()}.`,
    `Mi interessa: ${d.servizio}.`,
    `Budget: ${d.budget || "da definire"}.`,
  ];
  if (d.messaggio.trim()) parts.push(d.messaggio.trim());
  return parts.join(" ");
}

export function ContactForm() {
  const uid = useId();
  const [nome, setNome] = useState("");
  const [attivita, setAttivita] = useState("");
  const [servizio, setServizio] = useState("");
  const [budget, setBudget] = useState("");
  const [messaggio, setMessaggio] = useState("");
  const [telefono, setTelefono] = useState("");
  const [trappola, setTrappola] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<false | "whatsapp" | "ricontatto">(false);
  const [invio, setInvio] = useState(false);
  const [guasto, setGuasto] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const magnetRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_, contextSafe) =>
      deferSetup(
        contextSafe,
        () => {
          const form = formRef.current;
          const magnet = magnetRef.current;
          if (!form || !magnet) return;
          const mm = gsap.matchMedia();
          mm.add([MEDIA.desktop, MEDIA.mobile], () => {
            gsap.from("[data-field]", {
              opacity: 0,
              y: 12,
              duration: 0.6,
              stagger: 0.07,
              scrollTrigger: enterAt(form, "top 80%"),
            });
          });
          mm.add(`${MEDIA.desktop} and (hover: hover)`, () => {
            // Effetto magnetico leggero: massimo 10px
            const btn = magnet.firstElementChild as HTMLElement | null;
            if (!btn) return;
            const toX = gsap.quickTo(btn, "x", {
              duration: 0.5,
              ease: "power3",
            });
            const toY = gsap.quickTo(btn, "y", {
              duration: 0.5,
              ease: "power3",
            });
            const onMove = (e: MouseEvent) => {
              const r = magnet.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
              const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
              toX(gsap.utils.clamp(-10, 10, dx * 10));
              toY(gsap.utils.clamp(-10, 10, dy * 10));
            };
            const onLeave = () => {
              toX(0);
              toY(0);
            };
            magnet.addEventListener("mousemove", onMove);
            magnet.addEventListener("mouseleave", onLeave);
            return () => {
              magnet.removeEventListener("mousemove", onMove);
              magnet.removeEventListener("mouseleave", onLeave);
            };
          });
        },
        400,
      ),
    { scope: formRef },
  );

  // I bottoni "Scegli Starter/Growth/Domination" preselezionano il servizio
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-preselect]",
      );
      const v = el?.dataset.preselect;
      if (v && isServiceOption(v)) {
        setServizio(v);
        setSent(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Il test manda qui il pacchetto consigliato e le risposte, così arrivano già scritte nel messaggio
  useEffect(() => {
    const onTest = (e: Event) => {
      const d = (e as CustomEvent<{ servizio: string; messaggio: string }>).detail;
      if (!d) return;
      if (isServiceOption(d.servizio)) setServizio(d.servizio);
      setMessaggio(d.messaggio);
      setSent(false);
    };
    window.addEventListener("apex-test", onTest);
    return () => window.removeEventListener("apex-test", onTest);
  }, []);

  const validate = (conTelefono = false): Errors => {
    const e: Errors = {};
    if (nome.trim().length < 2) e.nome = "Scrivi il tuo nome.";
    if (attivita.trim().length < 2)
      e.attivita = "Scrivi il nome della tua attività.";
    if (!servizio) e.servizio = "Scegli il servizio che ti interessa.";
    if (!telefonoValido(telefono))
      e.telefono = "Controlla il numero, oppure lascialo vuoto.";
    if (conTelefono && (!telefono.trim() || e.telefono))
      e.telefono = "Scrivi il tuo numero: ti ricontattiamo lì.";
    return e;
  };

  const pronto = (conTelefono = false) => {
    const e = validate(conTelefono);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`${uid}-${first}`)?.focus();
    return !first;
  };

  // Senza WhatsApp: serve il numero e si aspetta la conferma del gestionale
  const ricontattami = async () => {
    if (invio || !pronto(true)) return;
    setGuasto(false);
    setInvio(true);
    const ok = await inviaConRisposta({
      nome,
      attivita,
      servizio,
      budget,
      messaggio: `Vuole essere ricontattato al telefono. ${messaggio}`.trim().slice(0, 2000),
      telefono,
      sito_web: trappola,
    });
    setInvio(false);
    if (!ok) return setGuasto(true);
    track("form_submit", { servizio, budget: budget || "non indicato", tipo: "ricontatto" });
    setSent("ricontatto");
  };

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!pronto()) return;
    setGuasto(false);
    const text = buildMessage({ nome, attivita, servizio, budget, messaggio });
    const url = `${site.whatsappUrl}?text=${encodeURIComponent(text)}`;
    inviaRichiesta({
      nome,
      attivita,
      servizio,
      budget,
      messaggio,
      telefono,
      sito_web: trappola,
    });
    track("form_submit", { servizio, budget: budget || "non indicato" });
    setSent("whatsapp");
    window.open(url, "_blank", "noopener");
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p
        id={`${uid}-${k}-err`}
        className="mt-2 text-[14px] text-[#c8102e]"
        role="alert"
      >
        {errors[k]}
      </p>
    ) : null;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      data-contact-form
      className="space-y-7"
    >
      <div data-field>
        <label htmlFor={`${uid}-nome`} className="label-mono text-ink/60">
          Nome *
        </label>
        <div className="field-wrap">
          <input
            id={`${uid}-nome`}
            name="nome"
            maxLength={80}
            className="field"
            autoComplete="given-name"
            placeholder="Come ti chiami?"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            aria-invalid={!!errors.nome}
            aria-describedby={errors.nome ? `${uid}-nome-err` : undefined}
            required
          />
        </div>
        {err("nome")}
      </div>

      <div data-field>
        <label htmlFor={`${uid}-attivita`} className="label-mono text-ink/60">
          Nome attività *
        </label>
        <div className="field-wrap">
          <input
            id={`${uid}-attivita`}
            name="attivita"
            maxLength={120}
            className="field"
            autoComplete="organization"
            placeholder="Es. Bar Centrale, Studio Rossi…"
            value={attivita}
            onChange={(e) => setAttivita(e.target.value)}
            aria-invalid={!!errors.attivita}
            aria-describedby={
              errors.attivita ? `${uid}-attivita-err` : undefined
            }
            required
          />
        </div>
        {err("attivita")}
      </div>

      <div data-field>
        <label htmlFor={`${uid}-servizio`} className="label-mono text-ink/60">
          Servizio che ti interessa *
        </label>
        <div className="field-wrap">
          <select
            id={`${uid}-servizio`}
            name="servizio"
            className="field"
            value={servizio}
            onChange={(e) => setServizio(e.target.value)}
            aria-invalid={!!errors.servizio}
            aria-describedby={
              errors.servizio ? `${uid}-servizio-err` : undefined
            }
            required
          >
            <option value="" disabled>
              Scegli…
            </option>
            {serviceOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        {err("servizio")}
      </div>

      <div data-field>
        <label htmlFor={`${uid}-budget`} className="label-mono text-ink/60">
          Budget indicativo{" "}
          <span className="normal-case tracking-normal">(facoltativo)</span>
        </label>
        <div className="field-wrap">
          <select
            id={`${uid}-budget`}
            name="budget"
            className="field"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          >
            <option value="">Non lo so ancora</option>
            {budgetOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div data-field>
        <label htmlFor={`${uid}-telefono`} className="label-mono text-ink/60">
          Telefono{" "}
          <span className="normal-case tracking-normal">
            (serve se vuoi essere ricontattato)
          </span>
        </label>
        <div className="field-wrap">
          <input
            id={`${uid}-telefono`}
            name="telefono"
            type="tel"
            inputMode="tel"
            maxLength={30}
            className="field"
            autoComplete="tel"
            placeholder="Se preferisci che ti chiamiamo noi"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            aria-invalid={!!errors.telefono}
            aria-describedby={
              errors.telefono ? `${uid}-telefono-err` : undefined
            }
          />
        </div>
        {err("telefono")}
      </div>

      {/* Campo per i robot: chi usa il sito non lo vede e non lo raggiunge */}
      <div hidden aria-hidden="true">
        <input
          name="sito_web"
          tabIndex={-1}
          autoComplete="off"
          value={trappola}
          onChange={(e) => setTrappola(e.target.value)}
        />
      </div>

      <div data-field>
        <label htmlFor={`${uid}-messaggio`} className="label-mono text-ink/60">
          Messaggio{" "}
          <span className="normal-case tracking-normal">(facoltativo)</span>
        </label>
        <div className="field-wrap">
          <textarea
            id={`${uid}-messaggio`}
            name="messaggio"
            className="field min-h-[96px] resize-y"
            rows={3}
            maxLength={2000}
            placeholder="Due righe su cosa vorresti ottenere."
            value={messaggio}
            onChange={(e) => setMessaggio(e.target.value)}
          />
        </div>
      </div>

      <div className="pt-2" data-field>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <span ref={magnetRef} className="inline-block w-full sm:w-auto">
            <Button type="submit" className="w-full sm:w-auto">
              <WhatsAppIcon />
              Invia su WhatsApp
            </Button>
          </span>
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={ricontattami}
            aria-disabled={invio}
          >
            {invio ? "Invio in corso" : "Ricontattatemi voi"}
          </Button>
        </div>
        {guasto && (
          <p role="alert" className="mt-3 font-semibold text-[#c8102e]">
            Non siamo riusciti a inviare la richiesta. Riprova, oppure chiamaci
            al {site.whatsappDisplay}.
          </p>
        )}
        <p className="mt-3 text-[14px] text-ink/60">
          Con WhatsApp si apre il messaggio già scritto. Se preferisci, lasci il
          numero e ti chiamiamo noi. Usiamo i dati solo per risponderti:{" "}
          <Link href="/privacy" className="underline">
            privacy
          </Link>
          .
        </p>
      </div>

      <p
        role="status"
        aria-live="polite"
        hidden={!sent}
        className="border-l-2 border-verde pl-4 text-[17px] font-medium text-ink"
      >
        {sent === "ricontatto"
          ? "Perfetto. Abbiamo il tuo numero: ti ricontattiamo noi entro 24 ore."
          : "Perfetto. Invia il messaggio su WhatsApp e ti rispondiamo entro 24 ore."}
      </p>

      <noscript>
        <p className="text-[15px] text-ink/70">
          Il form ha bisogno di JavaScript. Scrivici direttamente su{" "}
          <a
            href={site.whatsappUrl}
            className="underline"
            data-track="click_whatsapp"
            data-track-posizione="contatti"
          >
            WhatsApp
          </a>
          .
        </p>
      </noscript>
    </form>
  );
}
